package com.maglev.engine.service

/**
 * Persian digits for notification text: Latin digits become ۰۱۲۳۴۵۶۷۸۹ and a decimal point
 * between digits becomes ٫. Units and proper names (MB/s, Wi-Fi, VPN) stay Latin on purpose.
 */
object PersianText {
    private val DIGITS = charArrayOf('۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹')

    fun digits(text: String): String {
        val out = StringBuilder(text.length)
        for ((i, c) in text.withIndex()) {
            when {
                c in '0'..'9' -> out.append(DIGITS[c - '0'])
                c == '.' && i > 0 && i < text.length - 1 && text[i - 1].isDigit() && text[i + 1].isDigit() -> out.append('٫')
                else -> out.append(c)
            }
        }
        return out.toString()
    }

    fun digits(value: Number): String = digits(value.toString())

    /** "۴۵٪" */
    fun percent(pct: Int): String = "${digits(pct)}٪"
}
