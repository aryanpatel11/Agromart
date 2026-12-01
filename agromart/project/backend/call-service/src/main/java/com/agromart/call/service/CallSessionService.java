package com.agromart.call.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Tracks which seller a given buyer phone number should be bridged to when
 * that buyer's call reaches Twilio's webhook.
 *
 * Because a free-trial Twilio account only has ONE phone number, this map is
 * keyed by the BUYER's calling number (the "From" Twilio's webhook reports),
 * not by any session id — that's what lets many different buyers call the
 * exact same Twilio number at the same time and each get bridged to the
 * right seller. A second buyer calling in doesn't need a second Twilio
 * number; they just need a different key in this map.
 *
 * This is intentionally in-memory (ConcurrentHashMap), matching the brief:
 * sessions are short-lived (a phone call happens in the next few minutes or
 * not at all), so nothing here needs to survive a restart. Swap this out for
 * Redis if call-service is ever run as more than one instance.
 */
@Service
public class CallSessionService {

    public record Session(String sellerPhone, java.util.UUID sellerId, Instant expiresAt) {
        boolean isExpired() {
            return Instant.now().isAfter(expiresAt);
        }
    }

    private final ConcurrentHashMap<String, Session> sessionsByBuyerPhone = new ConcurrentHashMap<>();
    private final long ttlSeconds;

    public CallSessionService(@Value("${agromart.call.session-ttl-minutes:30}") long ttlMinutes) {
        this.ttlSeconds = ttlMinutes * 60;
    }

    public int ttlSeconds() {
        return (int) ttlSeconds;
    }

    public void startSession(String buyerPhoneE164, String sellerPhoneE164, java.util.UUID sellerId) {
        sessionsByBuyerPhone.put(
                buyerPhoneE164,
                new Session(sellerPhoneE164, sellerId, Instant.now().plusSeconds(ttlSeconds))
        );
    }

    /** Looks up (and evicts if expired) the session for an incoming caller number. */
    public Session findByBuyerPhone(String buyerPhoneE164) {
        Session session = sessionsByBuyerPhone.get(buyerPhoneE164);
        if (session == null) return null;
        if (session.isExpired()) {
            sessionsByBuyerPhone.remove(buyerPhoneE164);
            return null;
        }
        return session;
    }

    /** Normalizes a phone number to E.164, defaulting bare 10-digit numbers to +91 (India). */
    public static String normalize(String rawPhone) {
        if (rawPhone == null) return null;
        String trimmed = rawPhone.trim();
        String digits = trimmed.replaceAll("[^0-9]", "");
        if (trimmed.startsWith("+")) {
            return "+" + digits;
        }
        if (digits.length() == 10) {
            return "+91" + digits;
        }
        return "+" + digits;
    }
}
