package com.maglev.engine.share

/** Card copy. Mirrors `quickShareCopy` in constants/copy.ts; scripts/test-quick-share.js keeps the two equal. */
object QuickShareText {
    const val GETTING_DETAILS = "در حال گرفتن جزئیات…"
    const val MAGNET_NAME = "لینک مگنت"
    const val TORRENT_NAME = "فایل تورنت"
    const val ADDING = "در حال افزودن…"
    const val SIZE_UNKNOWN = "حجم نامشخص"
    const val SAVES_TO = "ذخیره می‌شود در"
    const val DOWNLOAD = "دانلود"
    const val DOWNLOAD_ANYWAY = "به هر حال دانلود کن"
    const val OPEN_IN_MAGLEV = "بازکردن در دانلودر ادریس"
    const val FREE_UP_SPACE = "آزادکردن فضا"
    const val FIND_VIDEOS = "پیداکردن ویدیوها در این صفحه"
    const val CLOSE = "بستن"
    const val CANCEL = "لغو"
    const val WEB_PAGE = "این صفحهٔ وب است، نه فایل"
    const val CHECKING = "در حال بررسی لینک…"
    const val SERVER_BUSY = "سرور مشغول است"
    const val COULD_NOT_CHECK = "این لینک بررسی نشد"
    const val TRY_AGAIN = "تلاش دوباره"
    const val NO_LINK = "در آنچه به اشتراک گذاشتید لینکی نیست"
    const val COPY_DETAILS = "کپی جزئیات"
    const val DETAILS_COPIED = "کپی شد. در گزارش اشکالتان بچسبانید."
    const val ALREADY_IN = "از قبل در دانلودر ادریس است"
    const val ADDED = "به دانلودر ادریس اضافه شد"
    const val ADDED_SERVICE_LATER = "به دانلودر ادریس اضافه شد. وقتی برنامه را باز کنید شروع می‌شود."
    const val COULD_NOT_ADD = "آن اضافه نشد. دوباره تلاش کنید."
    const val ENGINE_FAILED = "دانلودر ادریس شروع نشد. برنامه را باز کنید و دوباره تلاش کنید."

    /** The low-space line: the space to free, as formatted by the card. Mirrors `quickShareCopy.notEnoughSpace`. */
    fun notEnoughSpace(shortfall: String, othersPending: Boolean) =
        "فضای کافی نیست. برای دانلود این $shortfall آزاد کنید." + if (othersPending) " دانلودهای دیگرتان بقیه را استفاده می‌کنند." else ""

    /** A magnet sent to the default debrid service; it reaches the service a few seconds later. Mirrors `quickShareCopy.sendingTo`. */
    fun sendingTo(service: String) = "در حال فرستادن به $service"

    /** Some files of a share were skipped. [total] is how many the user shared. Mirrors `quickShareCopy.someKept`. */
    fun someKept(kept: Int, total: Int) = "${com.maglev.engine.service.PersianText.digits(kept)} از ${com.maglev.engine.service.PersianText.digits(total)} فایل اضافه شد. بقیه خوانده نشدند."

    // The Quick card for a video link. Mirrors `quickShareCopy.video`.
    const val EXPERIMENTAL = "آزمایشی"
    const val READING_VIDEO = "در حال خواندن ویدیو…"
    const val LOOKING_FOR_VIDEO = "در حال جستجوی ویدیو در این صفحه…"
    const val READING_PLAYLIST = "در حال خواندن فهرست پخش…"
    const val STILL_READING = "هنوز در حال خواندن است. برخی سایت‌ها کمی طول می‌کشند."
    const val GETTING_READY = "در حال آماده‌کردن پشتیبانی ویدیو…"
    const val MORE_OPTIONS = "گزینه‌های بیشتر"
    const val PICK_QUALITY = "کیفیتی انتخاب کنید"
    const val READ_THIS_VIDEO = "خواندن این ویدیو"
    const val PAGE_LINK_TITLE = "لینکی به صفحهٔ ویدیو"
    const val PART_OF_PLAYLIST = "بخشی از فهرست پخش"
    const val GET_PLAYLIST = "گرفتن فهرست پخش"
    const val CHOOSE_VIDEOS = "انتخاب ویدیوها"
    const val OPEN_IN_BROWSER = "بازکردن در مرورگر دانلودر ادریس"
    const val UPDATE_NOW = "به‌روزرسانی فوری"
    const val ADDING_TO_MAGLEV = "در حال افزودن به دانلودر ادریس"
    const val SLOW_TITLE = "این سایت بیش از حد طول می‌کشد"
    const val SLOW_BODY = "دانلودر ادریس کمی بیشتر تلاش می‌کند. می‌توانید آن را در مرورگر دانلودر ادریس هم باز کنید."
    const val PLAYLIST_TITLE = "این لینک فهرست پخش است"
    const val PLAYLIST_BODY = "انتخاب کنید کدام ویدیوها دانلود شوند."
    const val TOO_LONG_BODY = "دوباره تلاش کنید یا آن را در مرورگر دانلودر ادریس باز کنید."
    const val NO_SPACE_TITLE = "برای این ویدیو فضای کافی نیست"
    const val ALREADY_BODY = "در دانلودها است."
    const val SHOW = "نمایش"
    // Download right away: the bar, and the lines a card shows when the share opened it anyway. Mirrors
    // `quickShareCopy.bar` and `quickShareCopy.video` in constants/copy.ts.
    const val BAR_STARTS_LATER = "وقتی برنامه را باز کنید شروع می‌شود."
    const val BAR_ALREADY = "در حال افزودن این ویدیو است"
    const val BAR_CANCELLED = "لغوشده"
    const val UNDO = "بازگردانی"
    const val ASK_HINT = "برای کیفیت ویدیو «هر بار بپرس» را انتخاب کردید. برای دانلود بدون این کارت، در تنظیمات › سایت‌های ویدیویی کیفیتی انتخاب کنید."
    const val CHANGE = "تغییر"
    const val NEEDS_NOTIFICATIONS = "«دانلود فوری» به اعلان نیاز دارد. آن‌ها را در تنظیمات روشن کنید."
    /** The bar's muted line before anything is read: the site and what will be saved, never a claim about the video. */
    fun barLine(site: String, what: String) = "$site · $what"
    const val STORAGE_TITLE = "دانلودر ادریس نمی‌تواند در پوشهٔ دانلود شما ذخیره کند"
    const val STORAGE_BODY = "پوشه را در تنظیمات حافظه دوباره انتخاب کنید."
    const val OPEN_STORAGE = "بازکردن تنظیمات حافظه"

    // Sign-in for video sites. Mirrors `signInCopy` in constants/copy.ts (the card's words).
    const val NEEDS_TITLE_SHORT = "به حساب شما نیاز دارد"
    const val SIGN_IN_CAPTION = "مرورگر برنامه را باز می‌کند. وقتی تمام شد به اینجا برگردید."
    const val TRY_WITH_ACCOUNT = "دوباره با حساب من تلاش کن"
    const val ANOTHER_ACCOUNT = "ورود با حسابی دیگر"
    const val OTHER_WAYS = "استفاده از فایل کوکی"
    const val OPEN_COOKIES_FILE = "باز کردن فایل کوکی"
    const val OPEN_SETTINGS = "باز کردن تنظیمات"
    const val OPEN = "باز کردن"
    const val YES = "بله"
    const val NO = "نه"
    const val YT_RISK = "استفاده از حسابتان برای دانلودهای زیاد ممکن است باعث محدود یا مسدود شدن آن توسط YouTube شود."
    const val PRIVATE_SIGN_IN_TITLE = "مرور خصوصی روشن است"
    const val PRIVATE_SIGN_IN_BODY = "در این گوشی، ورود فقط تا وقتی در مرورگر هستید می‌ماند."
    fun signInTo(site: String) = "ورود به $site"
    fun signedInTo(site: String) = "وارد $site شدید"
    fun askNextTime(site: String) = "دفعهٔ بعد حسابتان در $site خودکار استفاده شود؟"

    /** The site's name in a sentence, or "این سایت" when the read didn't name one. */
    private fun siteOr(site: String?) = site?.takeIf { it.isNotEmpty() } ?: "این سایت"

    /** The quality line before the read: the setting, never a claim about the video. */
    fun upTo(quality: String) = "تا $quality"

    /** The Video | Audio switch. */
    const val SWITCH_LABEL = "ذخیره به‌صورت"
    const val VIDEO = "ویدیو"
    const val AUDIO = "صدا"
    const val PHOTO = "عکس"
    /** On Photo: one photo with its size when the read gave one, or every photo of a carousel. As `photoCopy` in constants/copy.ts. */
    fun youllGetPhoto(width: Int?, height: Int?) = if (width != null && height != null) "عکس را می‌گیرید · ${com.maglev.engine.service.PersianText.digits(width!!)} × ${com.maglev.engine.service.PersianText.digits(height!!)}" else "عکس را می‌گیرید"
    fun youllGetAllPhotos(n: Int) = "همهٔ ${com.maglev.engine.service.PersianText.digits(n)} عکس را می‌گیرید"
    const val PHOTOS_ONE_BY_ONE = "اندازهٔ کامل، یکی پس از دیگری ذخیره می‌شود."
    /** All, for a post of photos and videos: every item, photos as photos and videos as video. As `photoCopy` in constants/copy.ts. */
    const val ALL = "همه"
    fun youllGetEverything(photos: Int, videos: Int) =
        "می‌گیرید: " + (if (photos == 1) "۱ عکس" else "${com.maglev.engine.service.PersianText.digits(photos)} عکس") + " و " + (if (videos == 1) "۱ ویدیو" else "${com.maglev.engine.service.PersianText.digits(videos)} ویدیو")
    fun allOneByOne(quality: String) =
        if (quality == "best") "عکس‌ها اندازهٔ کامل، ویدیوها با بهترین کیفیت، یکی پس از دیگری ذخیره می‌شوند." else "عکس‌ها اندازهٔ کامل، ویدیوها تا $quality، یکی پس از دیگری ذخیره می‌شوند."

    /** The quality line before the read, in Audio: the format, never a claim about the video. */
    const val M4A_AUDIO = "صدای M4A"
    const val MP3_AUDIO = "صدای MP3"

    /** The Audio format setting as the line before the read says it: what will be saved, not a claim about the video. */
    fun audioBeforeRead(format: String) = when (format) {
        "best" -> "صدا با بهترین کیفیت"
        "original" -> "صدای اصلی"
        "opus" -> "صدای Opus"
        "mp3" -> MP3_AUDIO
        else -> M4A_AUDIO
    }
    const val NO_AUDIO = "این ویدیو صدایی ندارد که برنامه بتواند ذخیره کند."
    const val TALLEST = "بلندترین اندازه‌ای که این ویدیو دارد"

    /** "You'll get 1080p video · 252 MB", "You'll get 1080p video · ~252 MB", "You'll get M4A audio · size unknown": what the read says the file will be. */
    /** [size] is already a size label from `VideoSiteInfo.sizeLabel`, null when the site gave none. */
    fun youllGet(what: String, size: String?) = "می‌گیرید: $what · ${size ?: "حجم نامشخص"}"
    /** [line] is the Audio plan's own line ("Opus audio, 160 kbps · ~4.1 MB"): the kind, the bitrate and the size in one. */
    fun youllGetLine(line: String) = "می‌گیرید: $line"
    fun postVideos(n: Int) = "این پست ${com.maglev.engine.service.PersianText.digits(n)} ویدیو دارد. دانلودر ادریس اولی را ذخیره می‌کند."
    fun playlistMeta(n: Int) = if (n == 1) "فهرست پخش · ۱ ویدیو" else "فهرست پخش · ${com.maglev.engine.service.PersianText.digits(n)} ویدیو"
    fun firstOf(shown: Int, total: Int) = "نمایش ${com.maglev.engine.service.PersianText.digits(shown)} مورد اول از ${com.maglev.engine.service.PersianText.digits(total)}"
    fun unavailableLine(n: Int) =
        if (n == 1) "۱ ویدیو دانلود نمی‌شود. خصوصی است یا حذف شده." else "${com.maglev.engine.service.PersianText.digits(n)} ویدیو دانلود نمی‌شوند. خصوصی‌اند یا حذف شده‌اند."
    fun tooLong(host: String) = "$host برای پاسخ بیش از حد طول کشید"
    fun freeUp(size: String) = "برای دانلودش $size آزاد کنید."

    /**
     * Error titles (banner style) per read error code. An unknown code is "این ویدیو خوانده نشد". [source] only
     * matters for a missing sign-in: the cookies file has nothing for the site, or the browser isn't signed in.
     */
    fun errorTitle(code: String?, source: String? = null, post: Boolean = false): String = when (code) {
        "SITE_NOT_SUPPORTED" -> "اینجا ویدیویی که دانلودر ادریس بخواند نیست"
        "SITE_STREAM_ONLY" -> "این را از مرورگر دانلودر ادریس ذخیره کنید"
        "SITE_NO_FORMAT" -> "دانلودر ادریس نمی‌تواند این ویدیو را ذخیره کند"
        "SITE_PROTECTED" -> "این ویدیو قفل است"
        "SITE_UNAVAILABLE" -> "این ویدیو در دسترس نیست"
        "SITE_NEEDS_LOGIN" -> "به حساب شما نیاز دارد"
        "SITE_SIGN_IN_REFUSED" -> "حساب شما نمی‌تواند این را تماشا کند"
        "SITE_BLOCKED_WITH_SIGN_IN" -> "YouTube آن را مسدود کرد"
        "SITE_RATE_LIMITED" -> "فعلاً ویدیوهای زیادی است"
        "SIGN_IN_PRIVATE" -> "مرور خصوصی روشن است"
        "SIGN_IN_BROWSER_UNSUPPORTED" -> "از مرورگر دانلودر ادریس نمی‌توان استفاده کرد"
        "SIGN_IN_MISSING" -> if (source == "file") "در فایل کوکی‌های شما نیست" else "به حساب شما نیاز دارد"
        "SIGN_IN_FILE_UNREADABLE" -> "فایل کوکی‌هایتان را دوباره وارد کنید"
        "SIGN_IN_UNAVAILABLE" -> "از حساب شما نمی‌شد استفاده کرد"
        "SITE_NO_VIDEO" -> "در این پست ویدیویی نیست"
        "SITE_SNAPCHAT_DOWN" -> "بعداً دوباره Snapchat را امتحان کنید"
        "SITE_SNAPCHAT_STORY" -> "دانلودر ادریس نمی‌تواند این را از Snapchat ذخیره کند"
        "STREAM_LIVE" -> "این پخش زنده است"
        "SITE_UPCOMING" -> "این ویدیو هنوز شروع نشده است"
        "NETWORK" -> "آفلاین هستید"
        "VIDEO_SITES_OUTDATED" -> "پشتیبانی ویدیو به به‌روزرسانی نیاز دارد"
        "VIDEO_SITES_UNAVAILABLE" -> "سایت‌های ویدیویی در دسترس نیستند"
        "PLAYLIST_EMPTY" -> "در این فهرست پخش چیزی برای دانلود نیست"
        "LAN_ADDRESS" -> "این نشانی در شبکهٔ خودتان است"
        // A photo post is not a video: the general title names the post instead. As `videoReadErrorTitle` in constants/copy.ts.
        else -> if (post) "این پست خوانده نشد" else "این ویدیو خوانده نشد"
    }

    /**
     * The error's body. An unknown code gets the failed read's. [site] is the site that asked for an account
     * (`details.site`) and [source] where the account would have come from (`details.source`); neither is ever yt-dlp's text.
     */
    fun errorBody(code: String?, site: String? = null, source: String? = null, post: Boolean = false): String = when (code) {
        // [post] is a link to a post site (`VideoHosts.isPostLink`): its words say "post", as `videoSiteErrorMessage` does.
        "SITE_NOT_SUPPORTED" -> "آن را در مرورگر برنامه باز کنید تا ویدیو را پیدا کنید."
        "SITE_STREAM_ONLY" -> "این سایت ویدیو را تکه‌تکه می‌فرستد. آن را در مرورگر برنامه باز کنید، پخشش کنید، بعد در «پیدا کردن ویدیو» روی ویدیو بزنید."
        "SITE_NO_FORMAT" -> "سایت آن را به روشی ارائه می‌کند که برنامه هنوز نمی‌تواند ذخیره کند. آن را در مرورگر برنامه باز کنید تا نسخهٔ دیگری پیدا کنید."
        "SITE_PROTECTED" -> "سایت این ویدیو را قفل کرده است، پس برنامه نمی‌تواند آن را ذخیره کند."
        "SITE_UNAVAILABLE" -> "ممکن است خصوصی باشد، حذف شده باشد یا در محل شما مسدود باشد."
        "SITE_NEEDS_LOGIN" -> "${siteOr(site)} این ${if (post) "پست" else "ویدیو"} را فقط به واردشده‌ها نشان می‌دهد."
        "SITE_SIGN_IN_REFUSED" ->
            if (post) "حساب ${if (site != null) "$site " else ""}شما نمی‌تواند این پست را ببیند. ممکن است فقط برای اعضا باشد یا خصوصی باشد."
            else "حساب ${if (site != null) "$site " else ""}شما نمی‌تواند این ویدیو را ببیند. ممکن است فقط برای اعضا باشد یا خصوصی باشد."
        "SITE_BLOCKED_WITH_SIGN_IN" -> "YouTube این ویدیو را حتی با حساب شما مسدود کرد. ورود دوباره کمکی نمی‌کند. بعداً دوباره تلاش کنید."
        "SITE_RATE_LIMITED" -> "YouTube حساب یا اتصال شما را تا یک ساعت محدود کرده است. بعداً دوباره تلاش کنید."
        "SIGN_IN_PRIVATE" -> "برای استفاده از حسابتان مرور خصوصی را خاموش کنید. در این گوشی، خاموش کردنش شما را از همهٔ سایت‌های مرورگر برنامه هم خارج می‌کند."
        "SIGN_IN_BROWSER_UNSUPPORTED" -> "مرورگر برنامه در این گوشی نمی‌تواند ورودش را به اشتراک بگذارد."
        "SIGN_IN_MISSING" ->
            if (source == "file") "فایل کوکی واردشده برای ${site ?: "این سایت"} چیزی ندارد." else "${siteOr(site)} این ${if (post) "پست" else "ویدیو"} را فقط به واردشده‌ها نشان می‌دهد."
        "SIGN_IN_FILE_UNREADABLE" -> "برنامه دیگر نمی‌تواند فایل کوکی واردشده را باز کند."
        "SIGN_IN_UNAVAILABLE" -> "برنامه الان نتوانست از حساب شما استفاده کند. دوباره تلاش کنید."
        "SITE_NO_VIDEO" -> "در این پست ویدیویی نیست. آن را در مرورگر برنامه باز کنید تا ببینیدش."
        "SITE_SNAPCHAT_DOWN" -> "Snapchat در حال حاضر کار نمی‌کند. دانلودر ادریس خوانندهٔ ویدیوی خود را خودش به‌روز می‌کند، پس بعداً دوباره تلاش کنید."
        "SITE_SNAPCHAT_STORY" -> "استوری‌ها و نمایه‌های Snapchat ذخیره نمی‌شوند."
        "STREAM_LIVE" -> "وقتی پخش زنده تمام شد برنامه می‌تواند آن را ذخیره کند."
        "SITE_UPCOMING" -> "وقتی منتشر شد دوباره تلاش کنید."
        "READ_TIMEOUT" -> "سایت به‌موقع جواب نداد. اتصال یا VPN را بررسی کنید و دوباره تلاش کنید."
        "NETWORK" -> "به اینترنت وصل شوید، بعد دوباره تلاش کنید."
        "VIDEO_SITES_OUTDATED" -> "پشتیبانی ویدیو هنوز نسخهٔ همراه برنامه را اجرا می‌کند و سایت‌ها آن را رد می‌کنند. برنامه نسخهٔ تازه را خودش روی Wi-Fi می‌گیرد، یا «همین حالا به‌روز کنید» را بزنید."
        "VIDEO_SITES_UNAVAILABLE" -> "سایت‌های ویدیویی در این نسخه در دسترس نیستند."
        "PLAYLIST_EMPTY" -> "خالی است، یا همهٔ ویدیوهایش خصوصی یا حذف‌شده‌اند."
        "LAN_ADDRESS" -> "برنامه از نشانی‌های شبکهٔ خودتان ویدیو نمی‌خواند."
        else -> if (post) "این پست خوانده نشد. دوباره تلاش کنید." else "این ویدیو خوانده نشد. دوباره تلاش کنید."
    }
}

/**
 * What a read error offers: Maglev's browser, a new read, Close, the video support update, or Open (Download options for
 * the link, where the sign-in block is).
 */
enum class ErrorStep { BROWSER, RETRY, CLOSE, UPDATE, OPEN }

/**
 * The main and second action for each read error. Mirrors `videoSiteErrorAction` in utils/videoSites.ts: Try again
 * only where a second read can work, Maglev's browser where it can still save the video, Close where neither helps.
 * Any code not listed is a failed read.
 */
object VideoErrorSteps {
    fun of(code: String?): Pair<ErrorStep, ErrorStep?> = when (code) {
        // A sign-in code opens Download options, which reads again and shows the code's block (RATE_LIMITED has no way on).
        "SITE_NEEDS_LOGIN", "SITE_SIGN_IN_REFUSED", "SITE_BLOCKED_WITH_SIGN_IN", "SIGN_IN_PRIVATE", "SIGN_IN_MISSING",
        "SIGN_IN_FILE_UNREADABLE", "SIGN_IN_BROWSER_UNSUPPORTED", "SIGN_IN_UNAVAILABLE" -> ErrorStep.OPEN to ErrorStep.CLOSE
        "SITE_RATE_LIMITED" -> ErrorStep.CLOSE to null
        "SITE_NOT_SUPPORTED", "SITE_NO_FORMAT", "SITE_STREAM_ONLY", "SITE_UNAVAILABLE", "SITE_NO_VIDEO", "PLAYLIST_EMPTY" ->
            ErrorStep.BROWSER to ErrorStep.CLOSE
        "SITE_PROTECTED", "SITE_UPCOMING", "SITE_SNAPCHAT_DOWN", "SITE_SNAPCHAT_STORY", "LAN_ADDRESS", "VIDEO_SITES_UNAVAILABLE" -> ErrorStep.CLOSE to null
        "STREAM_LIVE" -> ErrorStep.CLOSE to ErrorStep.BROWSER
        "VIDEO_SITES_OUTDATED" -> ErrorStep.UPDATE to ErrorStep.CLOSE
        "NETWORK" -> ErrorStep.RETRY to ErrorStep.CLOSE
        else -> ErrorStep.RETRY to ErrorStep.BROWSER
    }

    /**
     * The one action a background job's notification and its Transfers line offer, as `VideoJob.action` names it.
     * Mirrors `videoJobAction` in utils/videoSites.ts. Every code has one: where the card would only close, a job that
     * may be out by now offers Try again, a post with nothing to save opens it in Maglev's browser, and the rest Show
     * (Transfers, where the line explains and can be dismissed). A full or lost download folder opens Storage settings.
     */
    fun jobAction(code: String?): String = when (code) {
        "SITE_UPCOMING" -> "try_again"
        "SITE_PROTECTED", "LAN_ADDRESS", "VIDEO_SITES_UNAVAILABLE", "SITE_RATE_LIMITED" -> "show"
        "PERMISSION", "DISK_FULL" -> "storage"
        else -> {
            val (main, second) = of(code)
            when (if (main != ErrorStep.CLOSE) main else second ?: ErrorStep.CLOSE) {
                ErrorStep.BROWSER -> "open_browser"
                ErrorStep.RETRY -> "try_again"
                ErrorStep.UPDATE -> "update"
                ErrorStep.OPEN -> "open"
                ErrorStep.CLOSE -> "show"
            }
        }
    }
}
