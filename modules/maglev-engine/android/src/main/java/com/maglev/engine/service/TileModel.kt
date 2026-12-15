package com.maglev.engine.service

enum class TileUiState { ACTIVE, INACTIVE }

enum class TileTap { PAUSE_ALL, RESUME_ALL, OPEN_APP }

/** What the Quick Settings tile shows and does for a [TransferSummary]. Pure, no Android types. */
data class TileModel(val state: TileUiState, val subtitle: String, val tapAction: TileTap) {
    companion object {
        /** A null summary means the engine is not running. */
        fun from(s: TransferSummary?): TileModel {
            if (s == null) return TileModel(TileUiState.INACTIVE, "دانلودی نیست", TileTap.OPEN_APP)
            if (s.busy > 0) {
                val subtitle = when {
                    s.downloading > 0 -> "${PersianText.digits(s.downloading)} دانلود در حال انجام است · ${Notifications.speed(s.downBps)}"
                    s.seeding > 0 -> "اشتراک‌گذاری ${PersianText.digits(s.seeding)}"
                    s.streaming && s.initializing == 0 && s.checking == 0 && s.queued == 0 -> "پخش جریانی"
                    s.lookingForInfo -> "در حال جست‌وجوی اطلاعات"
                    s.checking > 0 -> "در حال بررسی فایل‌ها"
                    else -> "منتظر جای خالی است"
                }
                return TileModel(TileUiState.ACTIVE, subtitle, TileTap.PAUSE_ALL)
            }
            val paused = s.pausedByUser + s.pausedByRules + s.pausedBySchedule
            if (paused == 0) return TileModel(TileUiState.INACTIVE, "دانلودی نیست", TileTap.OPEN_APP)
            val subtitle = when {
                s.pausedByUser == 0 && s.pausedByRules > 0 -> when (s.ruleReason) {
                    "battery" -> "باتری کم است"
                    "charging_only" -> "منتظر شارژر است"
                    "network_unvalidated" -> "منتظر اینترنت است"
                    "vpn_required" -> "منتظر VPN است"
                    "seed_metered" -> "اشتراک‌گذاری منتظر Wi-Fi است"
                    else -> "منتظر Wi-Fi است"
                }
                s.pausedByUser == 0 && s.pausedBySchedule > 0 -> "توقف زمان‌بندی‌شده"
                else -> "متوقف شد"
            }
            return TileModel(TileUiState.INACTIVE, subtitle, TileTap.RESUME_ALL)
        }
    }
}
