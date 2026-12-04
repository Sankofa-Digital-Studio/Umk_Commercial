package com.example.service

import java.util.Locale

internal object DuressWord {
    const val GRACE_MILLIS = 75_000L
    private val spaces = Regex("\\s+")
    private val phrase = Regex("[a-z]+(?: [a-z]+){0,5}")

    fun normalize(value: String): String = value.trim().lowercase(Locale.ROOT).replace(spaces, " ")

    fun isValid(value: String): Boolean = normalize(value).let { it.length in 6..60 && phrase.matches(it) }

    fun matches(expected: String, heard: String): Boolean = isValid(expected) && normalize(expected) == normalize(heard)
}

/** Main-thread state. Only final recognizer results are eligible for dispatch. */
internal class DuressSession(private val word: String) {
    private var deadline: Long? = null
    private var stopped = false

    fun leave(now: Long): Long {
        return deadline ?: (now + DuressWord.GRACE_MILLIS).also { deadline = it }
    }

    fun enter(now: Long): Boolean {
        if (hasExpired(now)) return false
        deadline = null
        return true
    }

    fun hasExpired(now: Long): Boolean = stopped || deadline?.let { now >= it } == true

    fun consumeFinal(heard: String, now: Long): Boolean {
        if (hasExpired(now) || !DuressWord.matches(word, heard)) return false
        stopped = true
        return true
    }
}
