package com.ggym.service;

import java.time.LocalDate;

import com.ggym.dto.AuthDtos.UserResponse;
import com.ggym.dto.PlanDtos.PlanResponse;
import com.ggym.dto.SubscriptionDtos.MemberCardResponse;
import com.ggym.entity.Plan;
import com.ggym.entity.Subscription;
import com.ggym.entity.User;

/** Entity to DTO conversions, kept in one place. */
public final class Mappers {

    private Mappers() {}

    public static UserResponse toUser(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getAge(), u.getEmail(), u.getRole().name(), u.getCreatedAt());
    }

    public static PlanResponse toPlan(Plan p) {
        return new PlanResponse(p.getId(), p.getCode(), p.getName(), p.getMarathiName(), p.getTagline(),
                p.getDurationMonths(), p.getPrice(), p.getFeatures(), p.isHighlighted(), p.isActive());
    }

    public static MemberCardResponse toCard(Subscription s) {
        User u = s.getUser();
        Plan p = s.getPlan();
        return new MemberCardResponse(s.getId(), s.getMemberCode(), u.getName(), u.getAge(), u.getEmail(),
                p.getCode(), p.getName(), p.getMarathiName(), p.getDurationMonths(),
                s.getStartDate(), s.getEndDate(), s.effectiveStatus(LocalDate.now()).name(),
                s.getAmountPaid(), s.getPaymentRef(), s.getCreatedAt());
    }
}
