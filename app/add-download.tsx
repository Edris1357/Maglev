import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChipGroup, friendlyPath } from '../components/settings/SettingsParts';
import { DownloadParts, PART_CHOICES, useLinkDownloadPrefs } from '../utils/prefs/linkDownloads';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { consumeTrustedShare, getLinkHeaders, maglevEngine, infoHashToMagnet, isDownloadLink, isShareOpen, isTorrentSource, normalizeIncoming, sanitizeFileName, type SignInMode, type SignInUse, type UrlProbe } from 'maglev-engine';
import { useTheme } from '../context/ThemeContext';
import { useMaglevEngine } from '../context/EngineContext';
import { ThemeColors, lineHeightFor, radius, spacing, touch, type } from '../constants/theme';
import { formatBytes, toFaDigits } from '../constants/format';
import { haptic } from '../constants/haptics';
import { StreamSheet } from '../components/browser/StreamSheet';
import { streamKindOfLink } from '../components/browser/streamChoice';
import type { DownloadOptions, FoundItem } from 'maglev-engine';
import { Banner, Button, EmptyBlock, ExperimentalTag, MorphButton, ProgressBar, RadioCard, Screen, TextField, useMorphSettle } from '../components/ui';
import { openBugReport } from '../utils/update/reportBug';
import { useDownloadAdmission } from '../utils/useDownloadAdmission';
import { actionRoute, probeErrorView } from '../utils/downloadCopy';
import { banners, empty, mobileDataLine, notices, recognisedCopy } from '../constants/copy';
import { recognisedLink } from '../utils/linkRecognised';
import { pickFolderForThisDownload } from '../utils/downloadFolder';
import { buildSavePreview, categoryIdForFolder } from '../utils/sortDestination';
import { useSettings } from '../context/SettingsContext';
import { START_ENGINE_LABEL, engineStoppedBody, isEngineStopped } from '../utils/addErrorNotice';
import { findFinishedDownload } from '../utils/alreadyDownloaded';
import { extractYouTubePlaylistUrl, isPlaylistUrl } from '../utils/videoPlaylist';
import { openBrowser } from '../utils/browser/openBrowser';
import { NextTimeQuestion, SignInErrorBlock, useNextTimeQuestion } from '../components/videoSites/SignInBlock';
import { isSignInCode, startFailureText } from '../utils/signIn';
import { fileKind } from '../utils/fileKind';
import { SubtitlesAutoRow, useSubtitlesAuto } from '../components/search/SubtitlesAutoRow';
import { askSubtitles, markNotThisOne } from '../utils/subtitles/requests';
import { buildAsk } from '../utils/addedTray';
import { videoSitesCopy } from '../constants/selfUpdateCopy';
import { joinTrayIfShowing } from '../components/search/AddedTray';
import {
  applySoundQuality, baseNameProblem, buildVideoSiteInfo, defaultSoundQuality, defaultVideoOption, engineHeaders, errorEndsHere, errorOffersBrowser,
  isNoVideoError, videoSiteErrorAction, isPostLink, isVideoLink, offersReaderUpdate, partsOption, suggestedBaseName, videoSiteErrorMessage,
  VIDEO_READ_OVERALL_MS,
  type SoundQuality, type VideoSiteErrorDetails, type VideoSiteInfo,
} from '../utils/videoSites';
import { startVideoSiteStream } from '../utils/videoSiteStream';
import { VideoReadProgress } from '../components/add/VideoReadProgress';
import { useBrowserPrefs } from '../utils/prefs/browser';
import { audioFormatOf, statsOption, videoFormat } from '../utils/stats/tag';
import { useDebugControls } from '../utils/debug/debugControls';

/** Add a download from a web link: probe the link, show what it is, then start. */
type Phase = 'input' | 'probing' | 'reading' | 'ready' | 'adding' | 'error';

/** Splits "movie.final.mp4" into "movie.final" and ".mp4". A leading dot or a long tail is not an extension. */
function splitName(name: string): { base: string; ext: string } {
  const i = name.lastIndexOf('.');
  if (i <= 0 || name.length - i > 9 || /\s/.test(name.slice(i))) return { base: name, ext: '' };
  return { base: name.slice(0, i), ext: name.slice(i) };
}

/** How long a guess on a page that isn't a known video site may take before it gives up and ends as a page link does. */
const PAGE_READ_MS = 20_000;

/** The read failures that prove a video is on an unlisted page, so they show their own message instead of "no video here". */
const PAGE_READ_KEEPS: ReadonlySet<string> = new Set(['SITE_NEEDS_LOGIN', 'SITE_PROTECTED', 'VIDEO_SITES_OUTDATED', 'SITE_STREAM_ONLY', 'STREAM_LIVE', 'SITE_UPCOMING']);

const INVALID_TEXT = "این لینک نیست. از لینکی استفاده کنید که با http یا https شروع شود.";

const PART_OPTIONS: { value: DownloadParts; label: string }[] = PART_CHOICES.map((n) => ({ value: n, label: toFaDigits(n) }));

export default function AddDownloadScreen() {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(colors, fontScale), [colors, fontScale]);
  const router = useRouter();
  const params = useLocalSearchParams<{ url?: string; source?: string; from?: string; private?: string }>();
  const { defaultStoragePath, storageStatus, downloads, probeUrl, probeStream, startDownload, showNotice, onMeteredNetwork, restartEngine } = useMaglevEngine();
  const { settings } = useSettings();
  // The browser adds `private=1` when it hands a video over from private browsing: Stats then stores no site for it.
  const privateOpen = params.private === '1';
  // Still the link a share opened this screen with (not one typed or pasted over it): Stats files it under "Shared to Maglev".
  const shareHere = () => isShareOpen({ url: params.url, from: params.from }) && [(params.url ?? '').trim(), normalizeIncoming((params.url ?? '').trim())].includes(urlRef.current);

  const [text, setText] = useState('');
  const [phase, setPhase] = useState<Phase>('input');
  const [message, setMessage] = useState<string | null>(null);
  const [errorView, setErrorView] = useState<ReturnType<typeof probeErrorView> | null>(null);
  const [probe, setProbe] = useState<UrlProbe | null>(null);
  const [notAFile, setNotAFile] = useState(false);
  // The page has no video: the error shows its message with Back only.
  const [noVideo, setNoVideo] = useState(false);
  // The read failed on the video support that came with the app: the error offers Update now.
  const [readerOld, setReaderOld] = useState(false);
  // The read is a guess on a link that isn't on the video-site list (the check called it a page): it says so while it
  // works and gives up after PAGE_READ_MS.
  const [pageRead, setPageRead] = useState(false);
  // The reader update (Update now) is running instead of a read: the reading screen says so, and its Cancel
  // stops the update's download, not a read.
  const [updating, setUpdating] = useState(false);
  // The video-site read's error code, for the second action of its error screen (بازکردن در مرورگر دانلودر ادریس).
  const [siteCode, setSiteCode] = useState<string | null>(null);
  // The site (and where an account would have come from) the read's error names, for the sign-in block.
  const [siteDetails, setSiteDetails] = useState<VideoSiteErrorDetails | null>(null);
  // What the last read said about your account: the next-time question asks only after a read that used it.
  const [signInUse, setSignInUse] = useState<SignInUse | null>(null);
  const nextTime = useNextTimeQuestion(signInUse);
  const [addError, setAddError] = useState<string | null>(null);
  const [addStopped, setAddStopped] = useState(false);
  const [folderLabel, setFolderLabel] = useState<string | null>(null);
  const [folderPath, setFolderPath] = useState<string | null>(null);
  const [previewFolder, setPreviewFolder] = useState<string | null>(null);
  const [streamItem, setStreamItem] = useState<FoundItem | null>(null);
  const [baseName, setBaseName] = useState('');
  // A link to a video page: the qualities found on it, and the one picked.
  const [site, setSite] = useState<VideoSiteInfo | null>(null);
  const [optionId, setOptionId] = useState<string | null>(null);
  // The Video quality setting, read through a ref because the page read below is a stable callback.
  const [videoPrefs] = useBrowserPrefs();
  const streamQualityRef = useRef(videoPrefs.streamQuality);
  streamQualityRef.current = videoPrefs.streamQuality;
  const [soundOverride, setSoundOverride] = useState<SoundQuality | null>(null);
  // Parts default to the Settings > Downloads pref; the chips below override it for this download only.
  const [linkPrefs] = useLinkDownloadPrefs();
  const [partsOverride, setPartsOverride] = useState<DownloadParts | null>(null);
  const parts: DownloadParts = partsOverride ?? linkPrefs.downloadParts;
  const token = useRef(0);
  const urlRef = useRef('');
  // A video link gets the Subtitles row.
  const fullName = probe ? baseName.trim() + splitName(probe.name).ext : '';
  const subs = useSubtitlesAuto(!!probe && fileKind(fullName || probe.name) === 'video');
  const allowLanRef = useRef(false);
  // The browser's sign-in the probe went out with; the download sends the same so both see the same file.
  const linkHeadersRef = useRef<Pick<DownloadOptions, 'headers'>>({});
  const startingRef = useRef(false);
  const settleMorph = useMorphSettle();
  // The id of the video-site read in flight, so Cancel, a new link or leaving kills its read process.
  const readIdRef = useRef<string | null>(null);

  const cancelRead = useCallback(() => {
    const id = readIdRef.current;
    readIdRef.current = null;
    if (id) void maglevEngine.videoSitesCancel(id);
  }, []);

  // Set once the person leaves, so a finished button settle does not send them to Transfers afterwards.
  const leftRef = useRef(false);
  useEffect(() => {
    leftRef.current = false;
    return () => {
      leftRef.current = true;
      cancelRead();
    };
  }, [cancelRead]);

  const close = useCallback(() => {
    leftRef.current = true;
    token.current++;
    cancelRead();
    // Only this screen's own Update now is stopped; a background daily update is left alone.
    if (updating) void maglevEngine.videoSitesCancelUpdate();
    if (router.canGoBack()) router.back();
    else router.dismissTo('/');
  }, [router, cancelRead, updating]);

  // Back to a blank slate for a new link, so nothing from the last one (an error, a quality list, a picked name) shows through.
  const resetState = useCallback(() => {
    token.current++;
    cancelRead();
    setSiteCode(null);
    setSiteDetails(null);
    setSignInUse(null);
    startingRef.current = false;
    setMessage(null);
    setErrorView(null);
    setProbe(null);
    setSite(null);
    setOptionId(null);
    setSoundOverride(null);
    setBaseName('');
    setNotAFile(false);
    setNoVideo(false);
    setReaderOld(false);
    setPageRead(false);
    setUpdating(false);
    setAddError(null);
    setAddStopped(false);
    setStreamItem(null);
    setPartsOverride(null);
    setPhase('input');
  }, [cancelRead]);

  // Reads a video page. Returns true when it took over (the quality list or an error is showing).
  // `quiet` keeps the page's own "not a file" answer when the page isn't a video site, instead of an error of ours.
  // `fresh` skips the 10-minute read cache: تلاش دوباره must really read again.
  const readSite = useCallback(async (input: string, mine: number, quiet: boolean, fresh = false, signIn?: SignInMode): Promise<boolean> => {
    setPageRead(quiet);
    setPhase('reading');
    const readId = `add-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    readIdRef.current = readId;
    // A guess on an unlisted page gets a short time: past it this screen stops waiting and the page's own ending shows.
    // A known video link gets the read's overall cap plus a grace: the native read ends by the cap itself
    // (READ_TIMEOUT), so this timer only fires when the native side never answers at all — and then this screen
    // stops waiting, kills its hold on the read and shows the timeout error with a retry instead of spinning.
    // The cancel only lets go of this screen's hold on the read. When another caller (a background job) is reading
    // the same link the read joins that one and keeps running for it, so the wait must end here, not on the answer.
    let timedOut = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const deadline = new Promise<null>((resolve) => {
      timer = setTimeout(
        () => {
          timedOut = true;
          if (readIdRef.current === readId) void maglevEngine.videoSitesCancel(readId);
          resolve(null);
        },
        quiet ? PAGE_READ_MS : VIDEO_READ_OVERALL_MS + 15_000,
      );
    });
    const answer = maglevEngine.videoSitesResolve(input, readId, fresh, signIn);
    const res = await Promise.race([answer, deadline]);
    if (timer) clearTimeout(timer);
    if (readIdRef.current === readId) readIdRef.current = null;
    if (mine !== token.current) return true;
    if (!res || (quiet && timedOut)) {
      if (quiet) return false;
      // The native read never answered: a timeout the person can retry, never an endless spinner.
      setSiteCode('READ_TIMEOUT');
      setSiteDetails(null);
      setNoVideo(false);
      setNotAFile(false);
      setReaderOld(false);
      setErrorView({ body: videoSiteErrorMessage('READ_TIMEOUT', null, isPostLink(input)), primary: 'retry' });
      setPhase('error');
      return true;
    }
    if (res.ok) {
      let raw: { formats?: unknown } | null = null;
      let info: VideoSiteInfo | null = null;
      try {
        raw = JSON.parse(res.json);
        info = buildVideoSiteInfo(raw);
      } catch {
        info = null;
      }
      // A post with photos (Instagram, X, Pinterest, Flickr...) is chosen on Download options: this screen only lists a
      // video's qualities, so it would end such a post on "no video". The read is cached, so that screen doesn't read again.
      // The person may have left while the read ran (a background job reading the same link still answers this call),
      // so a finished read must not open a screen over where they are now.
      if (info && info.photos.length > 0) {
        if (leftRef.current) return true;
        // `from=add-link` vouches for the link (the user already tapped گرفتن اطلاعات), `account` keeps a sign-in choice this
        // read succeeded with, and `private` keeps the host out of Stats.
        router.replace({
          pathname: '/download-options',
          params: { url: input, from: 'add-link', ...(signIn === 'on' ? { account: 'on' } : {}), ...(privateOpen ? { private: '1' } : {}) },
        });
        return true;
      }
      if (info && info.options.length > 0) {
        setSignInUse(res.signIn ?? null);
        setSite(info);
        // Start on the tallest row at or below the Video quality setting, not on the tallest row there is.
        const start = defaultVideoOption(info.options, streamQualityRef.current) ?? info.options[0];
        setOptionId(start.id);
        setSoundOverride(null);
        setBaseName(suggestedBaseName(info, start));
        setPhase('ready');
        return true;
      }
      // A page that lists no format at all has no video. One that lists formats Maglev can't save may still play in the browser.
      const none = !Array.isArray(raw?.formats) || raw.formats.length === 0;
      // On a page that isn't a known video site, no formats is just a page: it ends as a page link always did.
      if (quiet && none) return false;
      setSiteCode(none ? 'SITE_NO_VIDEO' : 'SITE_NO_FORMAT');
      // Both answers offer Maglev's browser, so both take the generic error view with that button.
      setNoVideo(false);
      setNotAFile(true);
      setErrorView({ body: videoSiteErrorMessage(none ? 'SITE_NO_VIDEO' : 'SITE_NO_FORMAT', null, isPostLink(input)), primary: 'retry' });
      setPhase('error');
      return true;
    }
    // On a page that isn't a known video site, only an answer that proves a video is there (sign-in, locked, old reader)
    // gets its own message. Every other failure is "no video here" and ends as a page link always did.
    if (quiet && !PAGE_READ_KEEPS.has(res.code ?? '') && !isSignInCode(res.code)) return false;
    setSiteCode(res.code ?? null);
    setSiteDetails(res.details ?? null);
    // A no-video post still offers Maglev's browser, so it takes the generic error view with that button.
    setNoVideo((isNoVideoError(res.code) || errorEndsHere(res.code)) && !errorOffersBrowser(res.code));
    setNotAFile(errorOffersBrowser(res.code));
    setReaderOld(offersReaderUpdate(res.code));
    setErrorView({ body: videoSiteErrorMessage(res.code, res.details, isPostLink(input)), primary: 'retry' });
    setPhase('error');
    return true;
  }, [router]);

  const submit = useCallback(
    async (raw: string, allowLan = false, fresh = false, signIn?: SignInMode) => {
      const input = normalizeIncoming(raw);
      // A magnet or a .torrent link is a torrent: hand it to افزودن تورنت instead of refusing it.
      if (isTorrentSource(input)) {
        router.replace({ pathname: '/add-torrent', params: { source: input } });
        return;
      }
      // A bare info hash (40 hex or 32 base32) is a torrent too.
      const hashMagnet = infoHashToMagnet(input);
      if (hashMagnet) {
        router.replace({ pathname: '/add-torrent', params: { source: hashMagnet } });
        return;
      }
      if (!isDownloadLink(input)) {
        setMessage(INVALID_TEXT);
        setPhase('input');
        return;
      }
      // A playlist link opens the picker instead of being read as one video.
      if (isPlaylistUrl(input)) {
        router.replace({ pathname: '/choose-videos', params: { url: input } });
        return;
      }
      resetState();
      const mine = ++token.current;
      urlRef.current = input;
      linkHeadersRef.current = {};
      allowLanRef.current = allowLan;
      // A video page (YouTube, X, Instagram...) has no file to probe: read the page for its videos.
      if (isVideoLink(input)) {
        await readSite(input, mine, false, fresh, signIn);
        return;
      }
      setPhase('probing');
      // An .m3u8 or .mpd link is a stream: offer the same quality sheet the browser uses.
      // When the probe says it is not a stream, carry on as a plain file.
      // The browser's sign-in for this link (cookies for its exact address), so a file behind a login is not "Forbidden".
      const linkHeaders = await getLinkHeaders(input);
      if (mine !== token.current) return;
      linkHeadersRef.current = Object.keys(linkHeaders).length ? { headers: linkHeaders } : {};
      const streamKind = streamKindOfLink(input);
      if (streamKind) {
        const sp = await probeStream(input, { ...(allowLan ? { allowLan: true } : {}), ...linkHeadersRef.current });
        if (mine !== token.current) return;
        if (sp.ok || (sp.code ?? '').toUpperCase().startsWith('STREAM_')) {
          setStreamItem({
            id: input, url: input, kind: 'video', mime: null, ext: streamKind === 'hls' ? 'm3u8' : 'mpd',
            name: '', size: null, width: null, height: null, source: 'page', stream: streamKind, pageUrl: '', pageTitle: '',
          });
          setPhase('input');
          return;
        }
      }
      const res = await probeUrl(input, { ...(allowLan ? { allowLan: true } : {}), ...linkHeadersRef.current });
      if (mine !== token.current) return;
      if (res.ok) {
        setProbe(res);
        setBaseName(splitName(res.name).base);
        setPhase('ready');
        return;
      }
      setProbe(null);
      // The server says the link is a playlist (its link has no .m3u8 or .mpd): the stream sheet takes it.
      if ((res.code ?? '').toUpperCase() === 'IS_STREAM') {
        setStreamItem({
          id: input, url: input, kind: 'video', mime: null, ext: 'm3u8',
          name: '', size: null, width: null, height: null, source: 'page', stream: 'hls', pageUrl: '', pageTitle: '',
        });
        setPhase('input');
        return;
      }
      // A web page that isn't a known video site may still hold a video: try it before giving up. A 403 is the same
      // guess (many pages refuse a plain request) and so is a page; a busy server (429, 503) is left alone.
      // The engine reports a 403 as LINK_REFUSED (a 403 on a link with a login is AUTH_REQUIRED, which is not guessed).
      const code = (res.code ?? '').toUpperCase();
      const pageGuess = code === 'NOT_A_FILE' || code === 'LINK_REFUSED';
      if (pageGuess && (await readSite(input, mine, true))) return;
      if (mine !== token.current) return;
      setNotAFile((res.code ?? '').toUpperCase() === 'NOT_A_FILE');
      setErrorView(probeErrorView(res.code, res.debugMessage, res.httpStatus));
      setPhase('error');
    },
    [probeUrl, probeStream, router, readSite, resetState],
  );

  // Update now: the person asked, so this may use mobile data even with "Update on mobile data" off. Then the same
  // link is read again with the new copy.
  const updateReaderAndRetry = useCallback(async () => {
    const mine = ++token.current;
    setUpdating(true);
    setPhase('reading');
    // Every native step of the update is bounded; this backstop only fires when the native side never answers,
    // and then the update is cancelled and the failure is shown with a retry instead of spinning for ever.
    let timer: ReturnType<typeof setTimeout> | null = null;
    const backstop = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), 210_000);
    });
    const res = await Promise.race([maglevEngine.videoSitesUpdate(), backstop]);
    if (timer) clearTimeout(timer);
    if (mine !== token.current) return;
    setUpdating(false);
    if (!res) void maglevEngine.videoSitesCancelUpdate();
    if (res && res.ok && res.status !== 'failed') {
      void submit(urlRef.current);
      return;
    }
    setErrorView({ body: videoSitesCopy.add.updateFailed, primary: 'retry' });
    setPhase('error');
  }, [submit]);

  // The `url` or `source` param (a share, a edrisdownloader:// link, or another screen) fills the field.
  // Only a share (`from=share`, set by app/+native-intent.tsx and stripped from every outside link)
  // or the افزودن تورنت hand-off (`from=add-torrent`) checks the link at once. Anything else waits for a tap, so a web page or app cannot make the
  // phone fetch a link by opening edrisdownloader://add-download.
  const lastIncoming = useRef<string | null>(null);
  useEffect(() => {
    const raw = params.url || params.source;
    const incoming = typeof raw === 'string' ? raw.trim() : '';
    if (!incoming) {
      lastIncoming.current = null;
      return;
    }
    if (incoming === lastIncoming.current) return;
    lastIncoming.current = incoming;
    // A new link while this screen is open (an error, the quality list or anything else showing) starts over.
    resetState();
    const shared = isShareOpen({ url: params.url, from: params.from });
    const clean = normalizeIncoming(incoming);
    // افزودن تورنت hands a plain web link over with `from=add-torrent` (also stripped from outside links):
    // the user already tapped گرفتن اطلاعات there, so run it once here instead of asking again.
    const handoff = params.from === 'add-torrent' && isDownloadLink(clean);
    if (shared || handoff) {
      setText(clean);
      void submit(clean);
      return;
    }
    if (isTorrentSource(clean)) {
      router.replace({ pathname: '/add-torrent', params: { source: clean } });
      return;
    }
    setText(clean);
    // The share card records the link it opens this screen with. If Android confirms it, this was a real share
    // whose `from` marker did not survive, so read it now. An outside edrisdownloader:// link has no record and waits.
    if (typeof params.url === 'string') {
      void consumeTrustedShare(incoming).then((trusted) => {
        if (trusted && lastIncoming.current === incoming) void submit(clean);
      });
    }
  }, [params.url, params.source, params.from, submit, router, resetState]);

  // Free space refreshes when the preview opens.
  const displayedOptions = useMemo(
    () => (site ? (soundOverride ? applySoundQuality(site, soundOverride) : site.options) : []),
    [site, soundOverride],
  );
  const picked = displayedOptions.find((o) => o.id === optionId) ?? null;
  const activeSoundTier: SoundQuality = soundOverride ?? defaultSoundQuality(picked, site?.audioOptions ?? []);
  const { doesntFit, noSpace } = useDownloadAdmission(probe?.size ?? picked?.estBytes ?? null, phase === 'ready');
  const sortEnabled = settings.storage.sortByType.enabled;
  const sortFolders = settings.storage.sortByType.folders;
  const previewInputName =
    site && picked
      ? `${sanitizeFileName(baseName.trim()) || 'video'}.${picked.extractAudio ? (picked.ext === 'mp3' ? 'mp3' : 'm4a') : picked.ext}`
      : probe
        ? (baseName.trim() ? baseName.trim() + splitName(probe.name).ext : '') || probe.name
        : null;

  useEffect(() => {
    if ((phase !== 'ready' && phase !== 'adding') || !sortEnabled || folderPath || !previewInputName) {
      setPreviewFolder(null);
      return;
    }
    let alive = true;
    maglevEngine
      .sortPreview({ name: previewInputName })
      .then((r) => {
        if (alive) setPreviewFolder(r.known ? r.folder : null);
      })
      .catch(() => {
        if (alive) setPreviewFolder(null);
      });
    return () => {
      alive = false;
    };
  }, [phase, sortEnabled, sortFolders, folderPath, previewInputName]);

  const savePreview = buildSavePreview({
    sortEnabled,
    customFolderLabel: folderLabel,
    isStagingRoot: settings.downloadFolder?.mode === 'staging',
    previewFolder,
    storageStatus,
    rootDisplay: settings.downloadFolder?.displayName ?? storageStatus?.path ?? defaultStoragePath,
  });
  const previewCategoryId = !folderPath && sortEnabled ? categoryIdForFolder(sortFolders, previewFolder) : null;
  const explicitCategoryId = previewCategoryId && previewCategoryId !== 'other' ? previewCategoryId : null;

  const onChangeText = (next: string) => {
    token.current++;
    setText(next);
    setMessage(null);
    setProbe(null);
    setSite(null);
    setSoundOverride(null);
    setPhase('input');
  };

  const handlePaste = async () => {
    haptic('tap');
    let clip = '';
    try {
      clip = (await Clipboard.getStringAsync()).trim();
    } catch {
      clip = '';
    }
    if (!clip) {
      setMessage(notices.inline.clipboardEmpty);
      setPhase('input');
      return;
    }
    const link = normalizeIncoming(clip);
    setText(link);
    void submit(link);
  };

  // "تغییر" picks a folder for this download only: the path goes to startDownload and the default folder is untouched.
  const handleChangeFolder = async () => {
    haptic('tap');
    try {
      const res = await pickFolderForThisDownload(() => maglevEngine.pickFolder());
      if (res.kind === 'cancelled') return;
      if (res.kind === 'unsupported') {
        setAddError(notices.inline.folderNotDirect);
        return;
      }
      setFolderPath(res.path);
      setFolderLabel(res.label);
    } catch {
      setAddError(notices.inline.folderPickerFailed);
    }
  };

  const nameProblem = baseNameProblem(baseName);
  const nameInvalid = nameProblem !== null;
  const nameError = nameProblem === 'empty' ? 'نام فایل را وارد کنید.' : nameProblem === 'slash' ? "نام فایل نمی‌تواند اسلش داشته باشد." : null;
  // The same link was downloaded before: say so, and still allow another copy.
  const already = phase === 'ready' || phase === 'adding' ? findFinishedDownload(urlRef.current, downloads) : null;
  const alreadyNote = already ? <Banner tone="info" title={notices.addDownload.alreadyDownloaded} body={already.name} /> : null;

  const start = async (fromError = false) => {
    if (startingRef.current) return;
    startingRef.current = true;
    try {
      setPhase('adding');
      setAddError(null);
      setAddStopped(false);
      const renamed = !fromError && probe && !nameInvalid && baseName.trim() + splitName(probe.name).ext !== probe.name
        ? baseName.trim() + splitName(probe.name).ext
        : null;
      const res = await startDownload(urlRef.current, {
        ...statsOption({ via: shareHere() ? 'share' : 'link', ...(privateOpen ? { noSite: true } : {}) }),
        ...(allowLanRef.current ? { allowLan: true } : {}),
        ...linkHeadersRef.current,
        ...(renamed ? { name: renamed } : {}),
        ...(folderPath ? { folder: folderPath } : {}),
        sort: !folderPath && sortEnabled,
        ...(explicitCategoryId ? { category: explicitCategoryId } : {}),
        segments: parts,
      });
      if (res.ok) {
        haptic('commit');
        if (probe && subs.show) {
          const ask = buildAsk({ infoHash: '', key: `d:${res.id}`, name: renamed ?? probe.name, sizeBytes: probe.size ?? undefined });
          // A link added while the Added message is on screen joins it; otherwise Auto asks on its own.
          const joined = joinTrayIfShowing({ hash: ask.key, name: renamed ?? probe.name, ask, auto: subs.on });
          if (!joined && subs.on) askSubtitles([ask], { auto: true });
          // Settings auto is on and this screen's switch is off: "not this one".
          else if (!joined && !subs.on && subs.settingsOn) markNotThisOne([ask]);
        }
        await settleMorph();
        if (leftRef.current) return;
        router.dismissTo('/');
        return;
      }
      if (res.code === 'DUPLICATE') {
        showNotice({ message: notices.addDownload.duplicate });
        router.dismissTo('/');
        return;
      }
      haptic('fail');
      const stopped = isEngineStopped(res);
      const reason = stopped ? engineStoppedBody(res) : startFailureText(res);
      if (fromError) {
        setErrorView({ body: reason, primary: 'retry' });
        setPhase('error');
        return;
      }
      setAddStopped(stopped);
      setAddError(reason || notices.inline.startDownloadFailed);
      setPhase('ready');
    } finally {
      startingRef.current = false;
    }
  };

  // A video page: add the picked quality. Two files (video and audio) are fetched and joined by the engine.
  const startSite = async () => {
    if (!site || !picked || startingRef.current) return;
    startingRef.current = true;
    try {
      setPhase('adding');
      setAddError(null);
      setAddStopped(false);
      const joined = partsOption(picked);
      const base = {
        headers: engineHeaders(picked.video),
        pageUrl: urlRef.current,
        fromRead: true,
        ...statsOption({
          via: 'video',
          format: picked.audioOnly ? audioFormatOf(null, !picked.extractAudio, picked.ext) : videoFormat(picked.height),
          durationSec: site.durationSec ?? undefined,
          ...(privateOpen ? { noSite: true } : {}),
        }),
        name: `${sanitizeFileName(baseName.trim()) || 'ویدیو'}.${picked.ext}`,
        ...(folderPath ? { folder: folderPath } : {}),
        sort: !folderPath && sortEnabled,
      };
      // A site that only streams: the row is a playlist, saved by the same stream path the browser's stream sheet uses.
      const res = picked.stream
        ? await startVideoSiteStream({ probeStream, startDownload }, picked, base)
        : await startDownload(picked.video.url, {
            ...base,
            ...(joined ? { parts: joined } : picked.extractAudio ? { extractAudio: true, segments: parts } : { segments: parts }),
          });
      if (res.ok) {
        haptic('commit');
        await settleMorph();
        if (leftRef.current) return;
        router.dismissTo('/');
        return;
      }
      if (res.code === 'DUPLICATE') {
        showNotice({ message: notices.addDownload.duplicate });
        router.dismissTo('/');
        return;
      }
      haptic('fail');
      const stopped = isEngineStopped(res);
      setAddStopped(stopped);
      setAddError(stopped ? engineStoppedBody(res) : startFailureText(res));
      setPhase('ready');
    } finally {
      startingRef.current = false;
    }
  };

  // The debug actions (pull request builds only) drive this screen through its own setters and its own Start.
  useDebugControls('add-download', {
    phase,
    failure: addError ?? (phase === 'error' ? errorView?.body ?? message : null),
    isSite: !!site,
    options: displayedOptions.map((o) => ({ id: o.id, height: o.height, audioOnly: o.audioOnly })),
    submit: (link: string) => {
      const clean = normalizeIncoming(link);
      setText(clean);
      void submit(clean);
    },
    setParts: (n: DownloadParts) => setPartsOverride(n),
    // Same as a tap on the row: the name follows the row, so an audio pick never keeps the video's height.
    pickOption: (id: string) => {
      setOptionId(id);
      const row = displayedOptions.find((o) => o.id === id);
      if (row && site) setBaseName(suggestedBaseName(site, row));
    },
    setFolder: (path: string) => {
      setFolderPath(path);
      setFolderLabel(friendlyPath(path));
    },
    start: () => void (site ? startSite() : start()),
  });

  // ---------- Reading a video page ----------
  if (phase === 'reading') {
    return (
      <Screen title="افزودن لینک" onBack={close} edges={['top', 'left', 'right', 'bottom']}>
        <VideoReadProgress
          kind={updating ? 'update' : pageRead ? 'page' : 'video'}
          onCancel={() => {
            token.current++;
            // Cancel stops the work itself: the update's download, or the read's reader process.
            if (updating) {
              void maglevEngine.videoSitesCancelUpdate();
              setUpdating(false);
            } else {
              cancelRead();
            }
            setPhase('input');
          }}
        />
      </Screen>
    );
  }

  // ---------- Probing ----------
  if (phase === 'probing') {
    return (
      <Screen title="افزودن لینک" onBack={close} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.centered}>
          <Text style={styles.heading} maxFontSizeMultiplier={type.maxFontSizeMultiplier} accessibilityLiveRegion="polite">در حال بررسی لینک…</Text>
          <View style={styles.loadingBar}>
            <ProgressBar indeterminate decorative />
          </View>
          <Button label="لغو" variant="ghost" onPress={() => { token.current++; setPhase('input'); }} />
        </View>
      </Screen>
    );
  }

  // ---------- Error ----------
  if (phase === 'error' && errorView?.primary === 'blocked') {
    return (
      <Screen title="افزودن لینک" onBack={close} edges={['top', 'left', 'right', 'bottom']}>
        <EmptyBlock
          icon="warning"
          error
          // BLOCKED comes from Wi-Fi only or from the VPN rule; only the first is "waiting for Wi-Fi".
          title={settings.network.wifiOnly ? empty.addDownload.waitingForNetwork.title : 'به‌خاطر تنظیمات شبکه‌تان مسدود شد'}
          body={errorView.body}
          primary={{ label: 'بازکردن تنظیمات', onPress: () => router.push(actionRoute('openNetworkSettings') ?? '/settings/network') }}
          secondary={{ label: 'با این حال اضافه کن', onPress: () => void start(true) }}
        />
      </Screen>
    );
  }
  if (phase === 'error' && errorView?.primary === 'allowDevice') {
    return (
      <Screen title="افزودن لینک" onBack={close} edges={['top', 'left', 'right', 'bottom']}>
        <EmptyBlock
          icon="warning"
          error
          title={empty.addDownload.deviceOnNetwork.title}
          body={errorView.body}
          primary={{ label: 'اجازه به این دستگاه', onPress: () => void submit(urlRef.current, true) }}
          secondary={{ label: 'برگشت', onPress: () => setPhase('input') }}
        />
      </Screen>
    );
  }
  if (phase === 'error' && siteCode && isSignInCode(siteCode)) {
    return (
      <Screen title="افزودن لینک" onBack={close} scroll edges={['top', 'left', 'right', 'bottom']}>
        <SignInErrorBlock
          code={siteCode}
          details={siteDetails}
          pageUrl={urlRef.current}
          onTryWithAccount={() => void submit(urlRef.current, false, true, 'on')}
          onRetry={() => void submit(urlRef.current, false, true, 'auto')}
          onClose={() => setPhase('input')}
          below={<Button label="چسباندن لینک دیگر" variant="ghost" fullWidth onPress={() => { setText(''); void handlePaste(); }} />}
        />
      </Screen>
    );
  }
  if (phase === 'error' && readerOld) {
    return (
      <Screen title="افزودن لینک" onBack={close} edges={['top', 'left', 'right', 'bottom']}>
        <EmptyBlock
          icon="warning"
          error
          title={empty.addDownload.badLink.title}
          body={errorView?.body}
          primary={{ label: videoSitesCopy.add.updateNow, onPress: () => void updateReaderAndRetry() }}
          secondary={{ label: 'برگشت', onPress: () => setPhase('input') }}
        />
      </Screen>
    );
  }
  if (phase === 'error' && noVideo) {
    return (
      <Screen title="افزودن لینک" onBack={close} edges={['top', 'left', 'right', 'bottom']}>
        <EmptyBlock
          icon="warning"
          error
          title={empty.addDownload.badLink.title}
          body={errorView?.body}
          primary={{ label: 'برگشت', onPress: () => setPhase('input') }}
          secondary={
            videoSiteErrorAction(siteCode ?? undefined).secondary === 'browser'
              ? { label: "بازکردن در مرورگر دانلودر ادریس", onPress: () => openBrowser(router, { url: urlRef.current }, 'replace') }
              : undefined
          }
        />
      </Screen>
    );
  }
  if (phase === 'error') {
    return (
      <Screen title="افزودن لینک" onBack={close} edges={['top', 'left', 'right', 'bottom']}>
        <EmptyBlock
          icon="warning"
          error
          title={empty.addDownload.badLink.title}
          body={errorView?.body}
          primary={
            notAFile
              ? { label: 'بازکردن در مرورگر', onPress: () => openBrowser(router, { url: urlRef.current }, 'replace') }
              : errorView?.primary === 'pasteAnother'
                ? { label: 'چسباندن لینک دیگر', onPress: () => { setText(''); void handlePaste(); } }
                : { label: 'تلاش دوباره', onPress: () => void submit(urlRef.current, false, true) }
          }
          secondary={
            notAFile
              ? { label: 'چسباندن لینک دیگر', onPress: () => { setText(''); void handlePaste(); } }
              : siteCode && videoSiteErrorAction(siteCode).secondary === 'browser'
                ? { label: "بازکردن در مرورگر دانلودر ادریس", onPress: () => openBrowser(router, { url: urlRef.current }, 'replace') }
                : { label: 'برگشت', onPress: () => setPhase('input') }
          }
        />
      </Screen>
    );
  }

  // ---------- Ready: a video page ----------
  if ((phase === 'ready' || phase === 'adding') && site && picked) {
    const adding = phase === 'adding';
    // A video shared from a playlist (`watch?v=…&list=…`): offer the whole list, from Choose videos.
    const fullPlaylistUrl = extractYouTubePlaylistUrl(urlRef.current);
    const mobileNote = mobileDataLine(onMeteredNetwork, settings.network.wifiOnly, picked.estBytes, picked.sizeExact);
    return (
      <Screen title="افزودن لینک" onBack={close} scroll contentStyle={styles.content} edges={['top', 'left', 'right', 'bottom']}>
        {alreadyNote}
        <TextField
          value={baseName}
          onChangeText={setBaseName}
          editable={!adding}
          mono
          multiline
          minLines={1}
          size="lg"
          trailing={<Text style={styles.ext} maxFontSizeMultiplier={type.maxFontSizeMultiplier}>{`.${picked.ext}`}</Text>}
          error={nameError ?? undefined}
          accessibilityLabel="نام فایل"
        />
        {fullPlaylistUrl ? (
          <View style={styles.actions}>
            <Button
              label="بازکردن فهرست پخش کامل"
              variant="secondary"
              disabled={adding}
              onPress={() => router.replace({ pathname: '/choose-videos', params: { url: fullPlaylistUrl } })}
            />
          </View>
        ) : null}
        {nextTime.site ? <NextTimeQuestion site={nextTime.site} onAnswer={nextTime.answer} /> : null}
        <View style={styles.labelRow}>
          <Text style={styles.meta}>کیفیت</Text>
          <ExperimentalTag />
        </View>
        <View style={styles.cards} accessibilityRole="radiogroup">
          {displayedOptions.map((o) => (
            <RadioCard
              key={o.id}
              title={o.label}
              description=""
              icon={o.audioOnly ? 'file-audio' : 'file-video'}
              selected={o.id === optionId}
              onPress={() => {
                haptic('select');
                setOptionId(o.id);
                setBaseName(suggestedBaseName(site, o));
              }}
            />
          ))}
        </View>
        {site.audioOptions.length > 1 && !!picked && (picked.audio !== null || picked.audioOnly) ? (
          <ChipGroup
            label="صدا"
            options={site.audioOptions.map((a) => ({ value: a.tier, label: a.label }))}
            value={activeSoundTier}
            onChange={(tier) => {
              haptic('select');
              setSoundOverride(tier);
            }}
          />
        ) : null}
        <View style={styles.captionRow}>
          <Text style={styles.caption}>لینک‌های ویدیو آزمایشی‌اند. اگر این یکی ناموفق بود،</Text>
          <Pressable
            onPress={openBugReport}
            hitSlop={{ top: 14, bottom: 14, left: 8, right: 8 }}
            accessibilityRole="link"
            accessibilityLabel="گزارش اشکال"
          >
            <Text style={styles.captionLink}>گزارشش دهید</Text>
          </Pressable>
          <Text style={styles.caption}>.</Text>
        </View>
        <View style={styles.destRow}>
          <View style={styles.destText}>
            <Text style={styles.meta}>ذخیره در</Text>
            <Text style={styles.dest} maxFontSizeMultiplier={type.maxFontSizeMultiplier} numberOfLines={1} ellipsizeMode="middle" accessibilityLabel={`ذخیره در ${savePreview.destination}`}>
              {savePreview.destination}
            </Text>
            {savePreview.note ? <Text style={styles.meta}>{savePreview.note}</Text> : null}
          </View>
          <Button label="تغییر" variant="secondary" disabled={adding} onPress={() => void handleChangeFolder()} />
        </View>
        {mobileNote ? <Banner tone="info" title={mobileNote} /> : null}
        {doesntFit ? <Banner tone="danger" title={banners.addDownload.notEnoughSpace.title} body={noSpace} /> : null}
        {addError ? (
          addStopped ? (
            <Banner
              tone="danger"
              title={empty.engineStopped.title}
              body={addError}
              actionLabel={START_ENGINE_LABEL}
              onAction={() => void restartEngine().then((ok) => { if (ok) void startSite(); })}
            />
          ) : (
            <Banner tone="danger" title={addError} />
          )
        ) : null}
        <View style={styles.gap}>
          <MorphButton label="شروع" morphed={adding} disabled={doesntFit || nameInvalid} onPress={() => void startSite()} />
          <Button label="لغو" variant="ghost" size="lg" fullWidth disabled={adding} onPress={close} />
        </View>
      </Screen>
    );
  }

  // ---------- Ready ----------
  if ((phase === 'ready' || phase === 'adding') && probe) {
    const adding = phase === 'adding';
    const size = probe.size;
    const mobileNote = mobileDataLine(onMeteredNetwork, settings.network.wifiOnly, size);
    return (
      <Screen title="افزودن لینک" onBack={close} scroll contentStyle={styles.content} edges={['top', 'left', 'right', 'bottom']}>
        {alreadyNote}
        <TextField
          value={baseName}
          onChangeText={setBaseName}
          editable={!adding}
          mono
          multiline
          minLines={1}
          size="lg"
          trailing={splitName(probe.name).ext ? <Text style={styles.ext} maxFontSizeMultiplier={type.maxFontSizeMultiplier}>{splitName(probe.name).ext}</Text> : null}
          error={nameError ?? undefined}
          accessibilityLabel="نام فایل"
        />
        <Text style={styles.meta}>{size != null ? formatBytes(size) : 'حجم نامشخص'}</Text>
        <Text style={styles.meta} numberOfLines={2}>{probe.urlDisplay}</Text>
        <Text style={styles.meta}>
          {probe.resumable ? 'این یکی را می‌توانید متوقف و ادامه دهید.' : "این سرور ادامه‌دادن را پشتیبانی نمی‌کند. اگر متوقف شود از اول شروع می‌شود."}
        </Text>
        <View style={styles.destRow}>
          <View style={styles.destText}>
            <Text style={styles.meta}>ذخیره در</Text>
            <Text style={styles.dest} maxFontSizeMultiplier={type.maxFontSizeMultiplier} numberOfLines={1} ellipsizeMode="middle" accessibilityLabel={`ذخیره در ${savePreview.destination}`}>
              {savePreview.destination}
            </Text>
            {savePreview.note ? <Text style={styles.meta}>{savePreview.note}</Text> : null}
          </View>
          <Button label="تغییر" variant="secondary" disabled={adding} onPress={() => void handleChangeFolder()} />
        </View>
        {subs.show ? <SubtitlesAutoRow on={subs.on} onChange={subs.setOn} disabled={adding} /> : null}
        {subs.node}
        <ChipGroup label="بخش‌ها" options={PART_OPTIONS} value={parts} onChange={(v) => setPartsOverride(v)} />
        {mobileNote ?<Banner tone="info" title={mobileNote} /> : null}
        {doesntFit ? <Banner tone="danger" title={banners.addDownload.notEnoughSpace.title} body={noSpace} /> : null}
        {addError ? (
          addStopped ? (
            <Banner
              tone="danger"
              title={empty.engineStopped.title}
              body={addError}
              actionLabel={START_ENGINE_LABEL}
              onAction={() => void restartEngine().then((ok) => { if (ok) void start(); })}
            />
          ) : (
            <Banner tone="danger" title={addError} />
          )
        ) : null}
        <View style={styles.gap}>
          <MorphButton label="شروع" morphed={adding} disabled={doesntFit || nameInvalid} onPress={() => void start()} />
          <Button label="لغو" variant="ghost" size="lg" fullWidth disabled={adding} onPress={close} />
        </View>
      </Screen>
    );
  }

  // ---------- Input ----------
  const canSubmit = text.trim().length > 0;
  const recognised = recognisedLink(text);
  return (
    <Screen title="افزودن لینک" onBack={close} scroll contentStyle={styles.content} edges={['top', 'left', 'right', 'bottom']}>
      <TextField
        label="لینک فایل"
        value={text}
        onChangeText={onChangeText}
        placeholder="لینکی بچسبانید"
        mono
        multiline
        minLines={3}
        returnKeyType="go"
        onSubmitEditing={() => canSubmit && void submit(text)}
        error={message ?? undefined}
        help={recognised ? recognisedCopy.line(recognised) : undefined}
        accessibilityLabel="لینک فایل"
      />
      <View style={styles.actions}>
        <Button label="چسباندن" icon="clipboard" variant="secondary" onPress={() => void handlePaste()} />
      </View>
      <View style={styles.gap}>
        <Button label="گرفتن اطلاعات" size="lg" fullWidth disabled={!canSubmit} onPress={() => void submit(text)} />
      </View>
      <StreamSheet item={streamItem} onClose={() => setStreamItem(null)} onStarted={() => { setStreamItem(null); close(); }} onCopyLink={(u) => Clipboard.setStringAsync(u).then(() => true, () => false)} />
    </Screen>
  );
}

const makeStyles = (c: ThemeColors, fontScale = 1) =>
  StyleSheet.create({
    // Extra bottom padding on top of Screen's bottom safe-area edge, so the last button keeps
    // clear air above the phone's navigation bar when the form is scrolled to the end.
    content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    gap: { marginTop: spacing.sm },
    cards: { gap: spacing.sm },
    labelRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
    captionRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
    caption: { ...type.body, fontSize: type.size.sm, lineHeight: lineHeightFor(type.size.sm, fontScale), color: c.textMuted },
    captionLink: {
      ...type.bodyStrong,
      fontSize: type.size.sm,
      lineHeight: lineHeightFor(type.size.sm, fontScale),
      color: c.accentText,
      marginStart: 4,
    },
    // Vertical padding keeps the heading clear of the header title above and the cancel button
    // clear of the bottom inset, however large the system font makes the centred block.
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.lg,
      paddingHorizontal: spacing.xxxl,
      paddingVertical: spacing.xl,
    },
    heading: {
      ...type.bodyStrong,
      fontSize: type.size.xl,
      // Capped in step with the Text's maxFontSizeMultiplier: the two-line Persian heading keeps a
      // 1.72x line box at a large system font instead of spilling over the header title.
      lineHeight: lineHeightFor(type.size.xl, fontScale, type.maxFontSizeMultiplier),
      color: c.text,
      textAlign: 'center',
      alignSelf: 'stretch',
    },
    loadingBar: { width: '70%' },
    ext: {
      ...type.mono,
      fontSize: type.size.lg,
      lineHeight: lineHeightFor(type.size.lg, fontScale, type.maxFontSizeMultiplier),
      color: c.textMuted,
    },
    meta: { ...type.mono, fontSize: type.size.sm, lineHeight: lineHeightFor(type.size.sm, fontScale), color: c.textMuted },
    destRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      padding: spacing.md,
      minHeight: touch.min,
    },
    // A floor width so the destination wraps above the تغییر button instead of being squeezed to a sliver.
    destText: { flex: 1, minWidth: 160 },
    dest: {
      ...type.mono,
      fontSize: type.size.md,
      lineHeight: lineHeightFor(type.size.md, fontScale, type.maxFontSizeMultiplier),
      color: c.text,
      marginTop: 2,
    },
  });
