package com.ggym.dto;

import java.time.Instant;
import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class ChatDtos {

    private ChatDtos() {}

    /**
     * A message to send. Members leave memberId empty (it's always their own
     * conversation); the gym team must set it. clientRef is echoed back so the
     * sender can replace its "sending" bubble with the saved message.
     */
    public record SendRequest(
            Long memberId,
            @NotBlank(message = "Type a message first") @Size(max = 1000, message = "Keep messages under 1000 characters") String content,
            String clientRef) {}

    /** Marks the other side's messages in a conversation as read. Members leave memberId empty. */
    public record ReadRequest(Long memberId) {}

    public record MessageResponse(
            Long id,
            Long memberId,
            String senderRole,
            String senderName,
            String content,
            Instant createdAt,
            Instant deliveredAt,
            Instant readAt,
            String clientRef) {}

    /**
     * Pushed over the WebSocket.
     * MESSAGE: a new message. DELIVERED / READ: every message in the conversation
     * written by the side other than `recipientRole` is now delivered / read.
     * PRESENCE: someone came online or went offline.
     */
    public record ChatEvent(String type, Long memberId, MessageResponse message, String recipientRole, Instant at, Boolean online) {

        public static ChatEvent message(MessageResponse m) {
            return new ChatEvent("MESSAGE", m.memberId(), m, null, m.createdAt(), null);
        }

        public static ChatEvent receipt(String type, Long memberId, String recipientRole, Instant at) {
            return new ChatEvent(type, memberId, null, recipientRole, at, null);
        }

        public static ChatEvent presence(Long memberId, boolean online) {
            return new ChatEvent("PRESENCE", memberId, null, null, Instant.now(), online);
        }
    }

    /** One row of the admin's chat list, with the member details shown beside the chat. */
    public record ConversationSummary(
            Long memberId,
            String name,
            String email,
            Integer age,
            Instant joinedAt,
            String planName,
            String planMarathiName,
            String memberCode,
            String membershipStatus,
            LocalDate validUntil,
            String lastMessage,
            String lastSenderRole,
            Instant lastAt,
            long unread,
            boolean online) {}

    /** What the member's chat window needs on open. */
    public record MemberChatState(boolean canChat, boolean teamOnline, long unread) {}
}
