package com.maglev.engine.service

/**
 * Every word the download notifications show, with no Android types so JVM tests can check them (the twin of
 * `QueueText` for the video queue). The model decides which line applies; this object only spells it.
 */
object DownloadNoticeText {
    /** U+00B7 with a space each side, the separator in every line. */
    const val SEP = " · "
    private const val ELLIPSIS = "…"
    private const val UP = "↑"
    private const val DOWN = "↓"

    /** Longest name shown in a row before it is cut in the middle. */
    const val NAME_MAX = 40

    const val OPEN_MAGLEV = "باز کردن برنامه"
    const val OPEN = "باز کردن"
    const val PAUSE_ALL = "توقف همه"
    const val RESUME_ALL = "ادامه همه"
    const val STOP_BOOST = "توقف حالت تقویت سرعت"
    const val UNLOCK_TO_SEE_MORE = "برای دیدن بیشتر قفل را باز کنید"
    const val EACH_HAS_OWN = "هر کدام اعلان خودش را دارد"

    /** The same text the app shows (`SpeedText`, twin of `formatSpeed`). */
    fun speed(bps: Long): String = SpeedText.format(bps)

    /** "12 min" style, without the word "left". Null when unknown. */
    fun eta(secs: Long): String? = when {
        secs < 0 -> null
        secs < 60 -> "کمتر از ۱ دقیقه"
        secs < 3600 -> "${PersianText.digits((secs + 59) / 60)} دقیقه"
        secs < 86_400 -> {
            val h = secs / 3600
            val m = (secs % 3600) / 60
            if (m == 0L) "${PersianText.digits(h)} ساعت" else "${PersianText.digits(h)} ساعت و ${PersianText.digits(m)} دقیقه"
        }
        else -> "${PersianText.digits(secs / 86_400)} روز و ${PersianText.digits((secs % 86_400) / 3600)} ساعت"
    }

    /** "about 4 min left"; "under 1 min left" is already approximate, so it takes no "about". Null when unknown. */
    fun etaAbout(secs: Long): String? {
        val e = eta(secs) ?: return null
        return if (secs < 60) "$e مانده" else "حدود $e مانده"
    }

    /**
     * A name longer than [NAME_MAX] is cut in the middle so the extension stays: the result is exactly [NAME_MAX]
     * characters. A surrogate pair is never split.
     */
    fun cutName(name: String, max: Int = NAME_MAX): String {
        if (name.length <= max) return name
        val keep = max - 1
        var head = (keep + 1) / 2
        var tail = keep - head
        if (head > 0 && Character.isHighSurrogate(name[head - 1])) head--
        if (tail > 0 && Character.isLowSurrogate(name[name.length - tail])) tail--
        return name.substring(0, head) + ELLIPSIS + name.substring(name.length - tail)
    }

    // region summary

    /** One download: the name is the title. */
    fun oneText(pct: Int, bps: Long, etaSecs: Long): String = listOfNotNull(
        if (pct >= 0) PersianText.percent(pct) else null,
        speed(bps),
        eta(etaSecs)?.let { "$it مانده" },
    ).joinToString(SEP)

    /** "3 on the way · 12.4 MB/s · about 4 min left". */
    fun severalTitle(count: Int, bps: Long, etaSecs: Long): String =
        listOfNotNull("${PersianText.digits(count)} دانلود در راه است", speed(bps), etaAbout(etaSecs)).joinToString(SEP)

    /** "2 on the way · 1 saved". */
    fun savedTitle(onWay: Int, saved: Int): String = "${PersianText.digits(onWay)} دانلود در راه است$SEP${PersianText.digits(saved)} ذخیره شد"

    /** "9.1 MB/s · about 3 min left". */
    fun speedEtaText(bps: Long, etaSecs: Long): String =
        listOfNotNull(speed(bps), etaAbout(etaSecs)).joinToString(SEP)

    /** "1 on the way · 1 seeding · 1 reading", with any 0 part left out and a saved count last. */
    fun mixedTitle(onWay: Int, seeding: Int, reading: Int, saved: Int): String = listOfNotNull(
        if (onWay > 0) "${PersianText.digits(onWay)} دانلود در راه است" else null,
        if (seeding > 0) "${PersianText.digits(seeding)} در حال اشتراک‌گذاری" else null,
        if (reading > 0) "${PersianText.digits(reading)} در حال خواندن" else null,
        if (saved > 0) "${PersianText.digits(saved)} ذخیره شد" else null,
    ).joinToString(SEP)

    /** "2.1 MB/s down · 180 KB/s up"; empty when nothing moves. */
    fun mixedText(downBps: Long, upBps: Long): String = listOfNotNull(
        if (downBps > 0) "${speed(downBps)} دانلود" else null,
        if (upBps > 0) "${speed(upBps)} بارگذاری" else null,
    ).joinToString(SEP)

    fun everyOwnTitle(count: Int): String = "${PersianText.digits(count)} دانلود در راه است"

    // endregion

    // region rows

    fun rowDownloading(name: String, pct: Int, bytesSoFar: Long): String =
        cutName(name) + SEP + (if (pct >= 0) PersianText.percent(pct) else CompletionPolicy.size(bytesSoFar))

    fun rowSeeding(name: String, upBps: Long): String = cutName(name) + SEP + "اشتراک‌گذاری $UP ${speed(upBps)}"
    fun rowReading(host: String): String = cutName(host) + SEP + "در حال خواندن$ELLIPSIS"
    fun rowQueued(name: String): String = cutName(name) + SEP + "در انتظار"
    fun rowChecking(name: String): String = cutName(name) + SEP + "در حال بررسی$ELLIPSIS"
    fun rowLooking(name: String): String = cutName(name) + SEP + "در حال جست‌وجوی اطلاعات$ELLIPSIS"
    fun moreRow(count: Int): String = "+${PersianText.digits(count)} مورد دیگر"

    // endregion

    // region states with no downloads on the way

    /**
     * Nothing runs and something waits on a rule. It wins over a pause by you: those downloads go on by themselves, which
     * is the news, and a download you paused by hand stays paused whatever this notification says.
     */
    private fun rulesOnly(s: TransferSummary) = s.busy == 0 && s.pausedByRules > 0

    internal fun reasonLabel(reason: String?): String = when (reason) {
        "battery" -> "باتری"
        "charging_only" -> "شارژ شدن"
        "storage_full" -> "فضای خالی"
        "storage_unavailable" -> "کارت حافظه"
        "network_unvalidated" -> "اینترنت"
        "vpn_required" -> "VPN"
        else -> "Wi-Fi"
    }

    /**
     * The title for every state the new lines above don't cover: seeding only, paused, waiting on a rule, the schedule,
     * checking, looking for info, waiting for a slot. The same words as before the summary was redone.
     */
    fun stateTitle(s: TransferSummary): String {
        val name = s.primaryName?.takeIf { it.isNotBlank() } ?: "دانلود"
        return when {
            s.downloading == 1 -> name
            s.downloading > 1 -> "$name +${PersianText.digits(s.downloading - 1)} مورد دیگر"
            s.seeding > 0 -> if (s.seeding == 1) "اشتراک‌گذاری ۱ تورنت" else "اشتراک‌گذاری ${PersianText.digits(s.seeding)} تورنت"
            rulesOnly(s) && s.ruleReason == "seed_metered" -> "متوقف شد: اشتراک‌گذاری منتظر Wi-Fi است"
            rulesOnly(s) && s.ruleReason == "storage_full" -> StorageGuard.PAUSED_TITLE
            rulesOnly(s) -> "متوقف شد: منتظر ${reasonLabel(s.ruleReason)} است"
            s.busy == 0 && s.pausedBySchedule > 0 -> "توقف زمان‌بندی‌شده"
            s.busy == 0 && s.pausedByUser > 0 -> if (s.pausedByUser == 1) "متوقف شد · ۱ دانلود" else "متوقف شد · ${PersianText.digits(s.pausedByUser)} دانلود"
            else -> "Edris Downloader"
        }
    }

    /** "3 downloads will go on by themselves". */
    fun goOnByThemselves(count: Int): String =
        if (count == 1) "۱ دانلود خودش ادامه پیدا می‌کند" else "${PersianText.digits(count)} دانلود خودشان ادامه پیدا می‌کنند"

    /** Empty string means no content text. */
    fun stateText(s: TransferSummary): String = when {
        s.downloading == 1 -> oneText(s.downloadingPct, s.downBps, s.primaryEtaSecs)
        s.downloading > 1 -> "${PersianText.digits(s.downloading)} دانلود در حال انجام است$SEP$DOWN ${speed(s.downBps)}"
        s.seeding > 0 -> "$UP ${speed(s.upBps)}"
        rulesOnly(s) && s.ruleReason == "storage_full" -> StorageGuard.PAUSED_TEXT
        rulesOnly(s) && s.ruleReason == "vpn_required" -> "برای ادامه، VPN را روشن کنید"
        rulesOnly(s) -> goOnByThemselves(s.pausedByRules)
        s.busy == 0 && s.pausedBySchedule > 0 -> s.scheduleResumeAt?.let { "ادامه در $it" } ?: ""
        s.lookingForInfo -> "در حال جست‌وجوی اطلاعات تورنت$ELLIPSIS"
        s.checking > 0 -> "در حال بررسی فایل‌ها$ELLIPSIS"
        s.queued > 0 -> "منتظر جای خالی است"
        // Resume all starts only what Pause all stopped, so it is offered (and named) only when Pause all stopped something.
        s.pausedByAll > 0 -> "برای ادامه، «ادامه همه» را بزنید"
        else -> ""
    }

    // endregion

    // region followed items' own notices

    const val PAUSE = "توقف"
    const val RESUME = "ادامه"
    const val CANCEL = "لغو"
    const val CHILD_QUEUED = "منتظر جای خالی است"
    const val CHILD_CHECKING = "در حال بررسی فایل‌ها$ELLIPSIS"
    const val CHILD_LOOKING = "در حال جست‌وجوی اطلاعات$ELLIPSIS"
    const val CHILD_FINISHING = "در حال تمام کردن فایل$ELLIPSIS"

    /** "Paused · 45%"; just "Paused" when the size is unknown. */
    fun childPaused(pct: Int): String = if (pct >= 0) "متوقف شد$SEP${PersianText.percent(pct)}" else "متوقف شد"

    /** "Waiting for Wi-Fi · 45%": a rule holds it and it goes on by itself. */
    fun childWaitingRule(reason: String?, pct: Int): String {
        val w = "منتظر ${reasonLabel(reason)} است"
        return if (pct >= 0) "$w$SEP${PersianText.percent(pct)}" else w
    }

    // endregion

    // region lock screen (public versions)

    /** "3 on the way · 12.4 MB/s": no names. */
    fun publicOnWay(count: Int, bps: Long): String = "${PersianText.digits(count)} دانلود در راه است$SEP${speed(bps)}"

    /** A followed or child notification. */
    fun publicChild(pct: Int): String = if (pct >= 0) "۱ دانلود$SEP${PersianText.percent(pct)}" else "۱ دانلود"

    // endregion

    // region batch done

    /** The sound line. [stopped] and [paused] are the batch's items that didn't make it. */
    fun batchTitle(saved: List<String>, stopped: Int, paused: Int): String = when {
        stopped == 0 && paused == 0 && saved.size == 1 -> saved[0]
        stopped == 0 && paused == 0 -> "همه ذخیره شدند$SEP${PersianText.digits(saved.size)} فایل"
        else -> listOfNotNull(
            "${PersianText.digits(saved.size)} ذخیره شد",
            if (stopped > 0) "${PersianText.digits(stopped)} متوقف شد" else null,
            if (paused > 0) "${PersianText.digits(paused)} در توقف" else null,
        ).joinToString(SEP)
    }

    /** "Saved · 1.4 GB" for one file, else the names, comma-separated. */
    fun batchText(saved: List<String>, sizeBytes: Long, single: Boolean): String =
        if (single) (if (sizeBytes > 0) "ذخیره شد$SEP${CompletionPolicy.size(sizeBytes)}" else "ذخیره شد") else saved.joinToString(", ")

    /** The notice for a finished file that could not be moved into the person's folder. Same words as the row. */
    const val COPY_FAILED = "در پوشهٔ شما ذخیره نشد. پوشه را در تنظیمات حافظه دوباره انتخاب کنید."
    const val STORAGE_SETTINGS = "تنظیمات حافظه"

    /** Names in the expanded view: up to 5. */
    const val BATCH_LINES = 5

    fun batchPublic(savedCount: Int, allSaved: Boolean): String = when {
        savedCount == 1 -> "۱ فایل ذخیره شد"
        allSaved -> "همه ذخیره شدند$SEP${PersianText.digits(savedCount)} فایل"
        else -> "${PersianText.digits(savedCount)} فایل ذخیره شد"
    }

    // endregion
}
