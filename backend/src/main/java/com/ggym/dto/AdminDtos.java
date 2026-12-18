package com.ggym.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class AdminDtos {

    private AdminDtos() {}

    public record PlanCount(String planName, long members) {}

    public record StatsResponse(
            long totalMembers,
            long activeMembers,
            long newMembersLast30Days,
            BigDecimal totalRevenue,
            List<PlanCount> activeByPlan) {}

    public record MemberRow(
            Long id,
            String name,
            Integer age,
            String email,
            Instant joinedAt,
            String membershipStatus,
            String planName,
            String memberCode,
            LocalDate validUntil) {}
}
