package com.ggym.websocket;

import java.util.List;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

/**
 * Browsers can't set headers on a WebSocket handshake, so the JWT arrives in the
 * STOMP CONNECT frame instead. Connections without a valid token are refused, and
 * only admins may listen to the team topic.
 */
@Component
@RequiredArgsConstructor
public class StompAuthInterceptor implements ChannelInterceptor {

    static final String ADMIN_TOPIC = "/topic/admin/";
    private static final String USER_QUEUE = "/user/queue/";

    private final JwtDecoder jwtDecoder;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }
        StompCommand command = accessor.getCommand();
        if (command == StompCommand.CONNECT || command == StompCommand.STOMP) {
            accessor.setUser(authenticate(accessor.getFirstNativeHeader("Authorization")));
        } else if (command == StompCommand.SUBSCRIBE) {
            checkSubscription((Authentication) accessor.getUser(), accessor.getDestination());
        } else if (command == StompCommand.SEND && accessor.getUser() == null) {
            throw new MessageDeliveryException("Not logged in");
        }
        return message;
    }

    private Authentication authenticate(String header) {
        if (header == null || !header.startsWith("Bearer ")) {
            throw new MessageDeliveryException("Log in to use chat");
        }
        try {
            Jwt jwt = jwtDecoder.decode(header.substring(7));
            String role = "ROLE_" + jwt.getClaimAsString("role");
            return new JwtAuthenticationToken(jwt, List.of(new SimpleGrantedAuthority(role)), jwt.getSubject());
        } catch (JwtException e) {
            throw new MessageDeliveryException("Your session has ended. Log in again.");
        }
    }

    private void checkSubscription(Authentication user, String destination) {
        if (user == null || destination == null) {
            throw new MessageDeliveryException("Not logged in");
        }
        boolean allowed = destination.startsWith(USER_QUEUE)
                || (destination.startsWith(ADMIN_TOPIC) && isAdmin(user));
        if (!allowed) {
            throw new MessageDeliveryException("You can't listen to " + destination);
        }
    }

    static boolean isAdmin(Authentication user) {
        return user.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
