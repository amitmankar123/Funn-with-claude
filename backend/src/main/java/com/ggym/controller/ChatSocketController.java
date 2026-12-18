package com.ggym.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.support.MethodArgumentNotValidException;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;

import com.ggym.dto.ChatDtos.ReadRequest;
import com.ggym.dto.ChatDtos.SendRequest;
import com.ggym.entity.Role;
import com.ggym.exception.ApiException;
import com.ggym.service.ChatService;

import lombok.RequiredArgsConstructor;

/** Messages arriving over the WebSocket. The principal was set by StompAuthInterceptor. */
@Controller
@RequiredArgsConstructor
public class ChatSocketController {

    private final ChatService chat;

    @MessageMapping("/chat.send")
    public void send(@Validated @Payload SendRequest req, Principal principal) {
        if (isAdmin(principal)) {
            if (req.memberId() == null) {
                throw ApiException.badRequest("Choose a conversation first.");
            }
            chat.sendFromAdmin(req.memberId(), req.content(), req.clientRef());
        } else {
            chat.sendFromMember(userId(principal), req.content(), req.clientRef());
        }
    }

    @MessageMapping("/chat.read")
    public void read(@Payload ReadRequest req, Principal principal) {
        if (isAdmin(principal)) {
            if (req.memberId() != null) {
                chat.read(req.memberId(), Role.ADMIN);
            }
        } else {
            chat.read(userId(principal), Role.CUSTOMER);
        }
    }

    /** Failures go back only to the sender, as {message}. */
    @MessageExceptionHandler
    @SendToUser(destinations = "/queue/chat-errors", broadcast = false)
    public Map<String, String> onError(Exception ex) {
        if (ex instanceof ApiException api) {
            return Map.of("message", api.getMessage());
        }
        if (ex instanceof MethodArgumentNotValidException invalid && invalid.getBindingResult() != null
                && invalid.getBindingResult().getFieldError() != null) {
            return Map.of("message", String.valueOf(invalid.getBindingResult().getFieldError().getDefaultMessage()));
        }
        return Map.of("message", "Your message couldn't be sent. Try again.");
    }

    private static Long userId(Principal principal) {
        return Long.valueOf(principal.getName());
    }

    private static boolean isAdmin(Principal principal) {
        return principal instanceof Authentication auth
                && auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
