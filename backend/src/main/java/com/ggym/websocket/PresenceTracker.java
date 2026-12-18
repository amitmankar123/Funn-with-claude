package com.ggym.websocket;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/**
 * Who is connected right now, counted per session because one person may have
 * several tabs open. Held in memory: fine for a single server instance.
 */
@Component
public class PresenceTracker {

    private record Session(Long userId, boolean admin) {}

    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    /** Returns true when this is the first session for that member (or the first admin). */
    public boolean connected(String sessionId, Long userId, boolean admin) {
        boolean wasOnline = admin ? teamOnline() : memberOnline(userId);
        sessions.put(sessionId, new Session(userId, admin));
        return !wasOnline;
    }

    /** Returns the user that went fully offline, or null if they still have other tabs open. */
    public Departure disconnected(String sessionId) {
        Session s = sessions.remove(sessionId);
        if (s == null) {
            return null;
        }
        boolean stillOnline = s.admin() ? teamOnline() : memberOnline(s.userId());
        return stillOnline ? null : new Departure(s.userId(), s.admin());
    }

    public record Departure(Long userId, boolean admin) {}

    public boolean memberOnline(Long userId) {
        return sessions.values().stream().anyMatch(s -> !s.admin() && s.userId().equals(userId));
    }

    public boolean teamOnline() {
        return sessions.values().stream().anyMatch(Session::admin);
    }
}
