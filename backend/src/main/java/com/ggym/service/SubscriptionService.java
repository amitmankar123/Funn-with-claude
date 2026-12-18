package com.ggym.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ggym.config.AppProperties;
import com.ggym.dto.SubscriptionDtos.MeResponse;
import com.ggym.dto.SubscriptionDtos.MemberCardResponse;
import com.ggym.entity.Plan;
import com.ggym.entity.Subscription;
import com.ggym.entity.SubscriptionStatus;
import com.ggym.entity.User;
import com.ggym.exception.ApiException;
import com.ggym.repository.PlanRepository;
import com.ggym.repository.SubscriptionRepository;
import com.ggym.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionRepository subscriptions;
    private final PlanRepository plans;
    private final UserRepository users;
    private final AppProperties props;

    /**
     * Buys a plan. Payment is mocked: it always succeeds and records a MOCK- reference.
     * Replace {@link #takePayment} with a real gateway call later.
     */
    @Transactional
    public MemberCardResponse subscribe(Long userId, Long planId) {
        User user = users.findById(userId).orElseThrow(() -> ApiException.notFound("Account not found."));
        Plan plan = plans.findById(planId)
                .filter(Plan::isActive)
                .orElseThrow(() -> ApiException.notFound("That plan isn't available."));

        LocalDate today = LocalDate.now();
        findActive(userId, today).ifPresent(active -> {
            throw ApiException.conflict("You already have an active membership until " + active.getEndDate() + ".");
        });

        Subscription sub = subscriptions.save(Subscription.builder()
                .user(user)
                .plan(plan)
                .startDate(today)
                .endDate(today.plusMonths(plan.getDurationMonths()).minusDays(1))
                .status(SubscriptionStatus.ACTIVE)
                .amountPaid(plan.getPrice())
                .paymentRef(takePayment())
                .build());
        sub.setMemberCode(String.format(Locale.ROOT, "%s-%02d-%05d",
                props.gym().memberCodePrefix(), today.getYear() % 100, sub.getId()));
        return Mappers.toCard(sub);
    }

    @Transactional(readOnly = true)
    public MemberCardResponse activeCard(Long userId) {
        return findActive(userId, LocalDate.now())
                .map(Mappers::toCard)
                .orElseThrow(() -> ApiException.notFound("You don't have an active membership yet."));
    }

    @Transactional(readOnly = true)
    public List<MemberCardResponse> history(Long userId) {
        return subscriptions.findByUserIdOrderByCreatedAtDesc(userId).stream().map(Mappers::toCard).toList();
    }

    @Transactional(readOnly = true)
    public MeResponse me(Long userId) {
        User user = users.findById(userId).orElseThrow(() -> ApiException.unauthorized("Your session has ended. Log in again."));
        MemberCardResponse active = findActive(userId, LocalDate.now()).map(Mappers::toCard).orElse(null);
        return new MeResponse(Mappers.toUser(user), active);
    }

    private java.util.Optional<Subscription> findActive(Long userId, LocalDate today) {
        return subscriptions.findFirstByUserIdAndStatusAndEndDateGreaterThanEqualOrderByEndDateDesc(
                userId, SubscriptionStatus.ACTIVE, today);
    }

    private String takePayment() {
        return "MOCK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
    }
}
