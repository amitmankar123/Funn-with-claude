package com.ggym.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.ggym.dto.ChatDtos.ConversationSummary;
import com.ggym.dto.ChatDtos.MemberChatState;
import com.ggym.dto.ChatDtos.MessageResponse;
import com.ggym.security.CurrentUser;
import com.ggym.service.ChatService;

import lombok.RequiredArgsConstructor;

/** Loads chat history. Sending and receipts happen over the WebSocket. */
@RestController
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chat;

    @GetMapping("/api/chat/state")
    public MemberChatState state(@AuthenticationPrincipal Jwt jwt) {
        return chat.memberState(CurrentUser.id(jwt));
    }

    @GetMapping("/api/chat/messages")
    public List<MessageResponse> myMessages(@AuthenticationPrincipal Jwt jwt) {
        return chat.history(CurrentUser.id(jwt));
    }

    @GetMapping("/api/admin/chat/conversations")
    public List<ConversationSummary> conversations() {
        return chat.conversations();
    }

    @GetMapping("/api/admin/chat/conversations/{memberId}/messages")
    public List<MessageResponse> messages(@PathVariable Long memberId) {
        return chat.history(memberId);
    }
}
