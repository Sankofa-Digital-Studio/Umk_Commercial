package com.example

import com.example.service.DuressSession
import com.example.service.DuressWord
import org.junit.Assert.*
import org.junit.Test

class AndroidDuressSessionTest {
    @Test
    fun acceptsAnExactNormalizedWordOrPhraseOnce() {
        assertTrue(DuressWord.matches("Lavender", " LAVENDER "))
        val session = DuressSession("lavender lantern")
        assertFalse(session.consumeFinal("the lavender lantern", 1))
        assertTrue(session.consumeFinal("LAVENDER   LANTERN ", 2))
        assertFalse(session.consumeFinal("lavender lantern", 3))
    }

    @Test
    fun backgroundGraceEndsAtSeventyFiveSecondsIncludingRepeatedStopEvents() {
        val session = DuressSession("lavender lantern")
        assertEquals(76_000L, session.leave(1000))
        assertEquals(76_000L, session.leave(1500))
        assertFalse(session.hasExpired(75_999))
        assertTrue(session.hasExpired(76_000))
        assertFalse(session.consumeFinal("lavender lantern", 76_000))
        assertFalse(session.enter(76_001))
    }

    @Test
    fun returningBeforeDeadlineStartsFreshGraceOnNextExit() {
        val session = DuressSession("lavender lantern")
        session.leave(1000)
        assertTrue(session.enter(75_999))
        assertEquals(155_000L, session.leave(80_000))
        assertTrue(session.consumeFinal("lavender lantern", 154_999))
    }
}
