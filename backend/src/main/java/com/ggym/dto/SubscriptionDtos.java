package com.ggym.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;

public final class SubscriptionDtos {

    private SubscriptionDtos() {}

    public record SubscribeRequest(@NotNull(message = "Choose a plan") Long planId) {}

    /** Everything printed on the member I-card. */
    public record MemberCardResponse(
            Long subscriptionId,
            String memberCode,
            String memberName,
            Integer memberAge,
            String memberEmail,
            String planCode,
            String planName,
            String planMarathiName,
            Integer durationMonths,
            LocalDate startDate,
            LocalDate endDate,
            String status,
            BigDecimal amountPaid,
            String paymentRef,
            Instant issuedAt) {}

    public record MeResponse(AuthDtos.UserResponse user, MemberCardResponse activeMembership) {}
}
