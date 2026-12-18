package com.ggym.service;

import java.time.Instant;
import java.util.List;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.ggym.dto.ChatDtos.ChatEvent;
import com.ggym.dto.ChatDtos.ConversationSummary;
import com.ggym.dto.ChatDtos.MemberChatState;
import com.ggym.dto.ChatDtos.MessageResponse;
import com.ggym.entity.Role;
import com.ggym.websocket.PresenceTracker;

import lombok.RequiredArgsConstructor;

/** Sends, delivers and reads chat messages, and pushes every change to both sides. */
@Service
@RequiredArgsConstructor
public class ChatService {

    public static final String ADMIN_TOPIC = "/topic/admin/chat";
    public static final String MEMBER_QUEUE = "/queue/chat";

    private final ChatStore store;
    private final PresenceTracker presence;
    private final SimpMessagingTemplate messaging;

    public void sendFromMember(Long memberId, String content, String clientRef) {
        MessageResponse saved = store.save(memberId, Role.CUSTOMER, store.nameOf(memberId), content,
                presence.teamOnline(), clientRef);
        broadcast(memberId, ChatEvent.message(saved));
    }

    public void sendFromAdmin(Long memberId, String content, String clientRef) {
        MessageResponse saved = store.save(memberId, Role.ADMIN, "Gym team", content,
                presence.memberOnline(memberId), clientRef);
        broadcast(memberId, ChatEvent.message(saved));
    }

    /** The reader has the conversation open: everything the other side wrote is now read. */
    public void read(Long memberId, Role reader) {
        Instant now = Instant.now();
        if (store.markRead(memberId, otherSide(reader), now) > 0) {
            broadcast(memberId, ChatEvent.receipt("READ", memberId, reader.name(), now));
        }
    }

    public void memberCameOnline(Long memberId) {
        messaging.convertAndSend(ADMIN_TOPIC, ChatEvent.presence(memberId, true));
        delivered(memberId, Role.CUSTOMER);
    }

    public void memberWentOffline(Long memberId) {
        messaging.convertAndSend(ADMIN_TOPIC, ChatEvent.presence(memberId, false));
    }

    public void teamCameOnline() {
        store.membersWithUndelivered(Role.CUSTOMER).forEach(id -> delivered(id, Role.ADMIN));
    }

    public List<MessageResponse> history(Long memberId) {
        return store.history(memberId);
    }

    public List<ConversationSummary> conversations() {
        return store.conversations(presence::memberOnline);
    }

    public MemberChatState memberState(Long memberId) {
        return new MemberChatState(store.hasActiveMembership(memberId), presence.teamOnline(),
                store.unreadFor(memberId, Role.ADMIN));
    }

    private void delivered(Long memberId, Role recipient) {
        Instant now = Instant.now();
        if (store.markDelivered(memberId, otherSide(recipient), now) > 0) {
            broadcast(memberId, ChatEvent.receipt("DELIVERED", memberId, recipient.name(), now));
        }
    }

    private void broadcast(Long memberId, ChatEvent event) {
        messaging.convertAndSendToUser(String.valueOf(memberId), MEMBER_QUEUE, event);
        messaging.convertAndSend(ADMIN_TOPIC, event);
    }

    private static Role otherSide(Role side) {
        return side == Role.ADMIN ? Role.CUSTOMER : Role.ADMIN;
    }
}
