package com.ggym.service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ggym.dto.ChatDtos.ConversationSummary;
import com.ggym.dto.ChatDtos.MessageResponse;
import com.ggym.entity.ChatMessage;
import com.ggym.entity.Role;
import com.ggym.entity.Subscription;
import com.ggym.entity.SubscriptionStatus;
import com.ggym.entity.User;
import com.ggym.exception.ApiException;
import com.ggym.repository.ChatMessageRepository;
import com.ggym.repository.SubscriptionRepository;
import com.ggym.repository.UserRepository;

import lombok.RequiredArgsConstructor;

/**
 * Database side of the chat. Kept apart from {@link ChatService} so every change
 * is committed before it's broadcast to other people.
 */
@Service
@RequiredArgsConstructor
public class ChatStore {

    private final ChatMessageRepository messages;
    private final UserRepository users;
    private final SubscriptionRepository subscriptions;

    @Transactional
    public MessageResponse save(Long memberId, Role sender, String senderName, String content, boolean delivered, String clientRef) {
        User member = users.findById(memberId)
                .filter(u -> u.getRole() == Role.CUSTOMER)
                .orElseThrow(() -> ApiException.notFound("Member not found."));
        if (sender == Role.CUSTOMER && !hasActiveMembership(memberId)) {
            throw ApiException.badRequest("Chat opens once you have an active membership.");
        }
        ChatMessage saved = messages.save(ChatMessage.builder()
                .member(member)
                .senderRole(sender)
                .senderName(senderName)
                .content(content.trim())
                .deliveredAt(delivered ? Instant.now() : null)
                .build());
        return toResponse(saved, clientRef);
    }

    @Transactional
    public int markRead(Long memberId, Role sender, Instant at) {
        return messages.markRead(memberId, sender, at);
    }

    @Transactional
    public int markDelivered(Long memberId, Role sender, Instant at) {
        return messages.markDelivered(memberId, sender, at);
    }

    @Transactional(readOnly = true)
    public List<Long> membersWithUndelivered(Role sender) {
        return messages.membersWithUndelivered(sender);
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> history(Long memberId) {
        return messages.findByMemberIdOrderByIdAsc(memberId).stream().map(m -> toResponse(m, null)).toList();
    }

    @Transactional(readOnly = true)
    public long unreadFor(Long memberId, Role sender) {
        return messages.countByMemberIdAndSenderRoleAndReadAtIsNull(memberId, sender);
    }

    @Transactional(readOnly = true)
    public boolean hasActiveMembership(Long memberId) {
        return subscriptions.findFirstByUserIdAndStatusAndEndDateGreaterThanEqualOrderByEndDateDesc(
                memberId, SubscriptionStatus.ACTIVE, LocalDate.now()).isPresent();
    }

    @Transactional(readOnly = true)
    public String nameOf(Long userId) {
        return users.findById(userId).map(User::getName).orElse("Member");
    }

    /** Conversations with a message, newest first, each with the member's details. */
    @Transactional(readOnly = true)
    public List<ConversationSummary> conversations(Function<Long, Boolean> isOnline) {
        Map<Long, Long> unread = new HashMap<>();
        for (Object[] row : messages.countUnreadBySender(Role.CUSTOMER)) {
            unread.put((Long) row[0], (Long) row[1]);
        }
        Map<Long, Subscription> latestPlan = subscriptions.findAllWithUser().stream()
                .collect(Collectors.toMap(s -> s.getUser().getId(), Function.identity(),
                        (a, b) -> a.getEndDate().isAfter(b.getEndDate()) ? a : b));
        LocalDate today = LocalDate.now();

        return messages.findLatestPerConversation().stream().map(m -> {
            User u = m.getMember();
            Subscription s = latestPlan.get(u.getId());
            return new ConversationSummary(
                    u.getId(), u.getName(), u.getEmail(), u.getAge(), u.getCreatedAt(),
                    s == null ? null : s.getPlan().getName(),
                    s == null ? null : s.getPlan().getMarathiName(),
                    s == null ? null : s.getMemberCode(),
                    s == null ? "NONE" : s.effectiveStatus(today).name(),
                    s == null ? null : s.getEndDate(),
                    m.getContent(), m.getSenderRole().name(), m.getCreatedAt(),
                    unread.getOrDefault(u.getId(), 0L),
                    isOnline.apply(u.getId()));
        }).toList();
    }

    private MessageResponse toResponse(ChatMessage m, String clientRef) {
        return new MessageResponse(m.getId(), m.getMember().getId(), m.getSenderRole().name(), m.getSenderName(),
                m.getContent(), m.getCreatedAt(), m.getDeliveredAt(), m.getReadAt(), clientRef);
    }
}
