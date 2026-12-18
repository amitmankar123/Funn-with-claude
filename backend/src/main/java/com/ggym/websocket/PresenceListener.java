package com.ggym.websocket;

import java.security.Principal;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;
import org.springframework.web.socket.messaging.SessionSubscribeEvent;

import com.ggym.service.ChatService;

import lombok.RequiredArgsConstructor;

/**
 * Marks people online once they subscribe to chat (not merely connect), so a
 * "delivered" tick means their app is really listening.
 */
@Component
@RequiredArgsConstructor
public class PresenceListener {

    private final PresenceTracker presence;
    private final ChatService chat;

    @EventListener
    public void onSubscribe(SessionSubscribeEvent event) {
        SimpMessageHeaderAccessor headers = SimpMessageHeaderAccessor.wrap(event.getMessage());
        Principal user = event.getUser();
        if (!(user instanceof Authentication auth) || headers.getDestination() == null
                || !headers.getDestination().endsWith("/chat")) {
            return;
        }
        Long userId = Long.valueOf(auth.getName());
        boolean admin = StompAuthInterceptor.isAdmin(auth);
        if (presence.connected(headers.getSessionId(), userId, admin)) {
            if (admin) {
                chat.teamCameOnline();
            } else {
                chat.memberCameOnline(userId);
            }
        }
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        PresenceTracker.Departure gone = presence.disconnected(event.getSessionId());
        if (gone != null && !gone.admin()) {
            chat.memberWentOffline(gone.userId());
        }
    }
}
