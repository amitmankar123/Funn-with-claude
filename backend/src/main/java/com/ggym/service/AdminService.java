package com.ggym.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ggym.dto.AdminDtos.MemberRow;
import com.ggym.dto.AdminDtos.PlanCount;
import com.ggym.dto.AdminDtos.StatsResponse;
import com.ggym.dto.SubscriptionDtos.MemberCardResponse;
import com.ggym.entity.Role;
import com.ggym.entity.Subscription;
import com.ggym.entity.SubscriptionStatus;
import com.ggym.entity.User;
import com.ggym.exception.ApiException;
import com.ggym.repository.ChatMessageRepository;
import com.ggym.repository.SubscriptionRepository;
import com.ggym.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository users;
    private final SubscriptionRepository subscriptions;
    private final ChatMessageRepository chatMessages;

    @Transactional(readOnly = true)
    public StatsResponse stats() {
        LocalDate today = LocalDate.now();
        List<Subscription> all = subscriptions.findAllWithUser();
        Map<String, Long> byPlan = all.stream()
                .filter(s -> s.effectiveStatus(today) == SubscriptionStatus.ACTIVE)
                .collect(Collectors.groupingBy(s -> s.getPlan().getName(), LinkedHashMap::new, Collectors.counting()));
        return new StatsResponse(
                users.countByRole(Role.CUSTOMER),
                subscriptions.countByStatusAndEndDateGreaterThanEqual(SubscriptionStatus.ACTIVE, today),
                users.countByRoleAndCreatedAtAfter(Role.CUSTOMER, Instant.now().minus(30, ChronoUnit.DAYS)),
                subscriptions.totalRevenue(),
                byPlan.entrySet().stream().map(e -> new PlanCount(e.getKey(), e.getValue())).toList());
    }

    /** Every member with their latest membership, newest members first. */
    @Transactional(readOnly = true)
    public List<MemberRow> members(String search) {
        LocalDate today = LocalDate.now();
        Map<Long, Subscription> latest = subscriptions.findAllWithUser().stream()
                .collect(Collectors.toMap(s -> s.getUser().getId(), Function.identity(),
                        (a, b) -> a.getEndDate().isAfter(b.getEndDate()) ? a : b));
        String q = search == null ? "" : search.trim().toLowerCase();
        return users.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER).stream()
                .filter(u -> q.isEmpty() || u.getName().toLowerCase().contains(q) || u.getEmail().contains(q))
                .map(u -> toRow(u, latest.get(u.getId()), today))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MemberCardResponse> subscriptions() {
        return subscriptions.findAllWithUser().stream()
                .sorted(Comparator.comparing(Subscription::getCreatedAt).reversed())
                .map(Mappers::toCard)
                .toList();
    }

    @Transactional
    public MemberCardResponse cancelSubscription(Long id) {
        Subscription sub = subscriptions.findById(id).orElseThrow(() -> ApiException.notFound("Membership not found."));
        sub.setStatus(SubscriptionStatus.CANCELLED);
        return Mappers.toCard(sub);
    }

    @Transactional
    public void deleteMember(Long id) {
        User user = users.findById(id).orElseThrow(() -> ApiException.notFound("Member not found."));
        if (user.getRole() == Role.ADMIN) {
            throw ApiException.badRequest("Admin accounts can't be deleted here.");
        }
        chatMessages.deleteByMemberId(id);
        subscriptions.deleteByUserId(id);
        users.delete(user);
    }

    private MemberRow toRow(User u, Subscription s, LocalDate today) {
        if (s == null) {
            return new MemberRow(u.getId(), u.getName(), u.getAge(), u.getEmail(), u.getCreatedAt(), "NONE", null, null, null);
        }
        return new MemberRow(u.getId(), u.getName(), u.getAge(), u.getEmail(), u.getCreatedAt(),
                s.effectiveStatus(today).name(), s.getPlan().getName(), s.getMemberCode(), s.getEndDate());
    }
}
