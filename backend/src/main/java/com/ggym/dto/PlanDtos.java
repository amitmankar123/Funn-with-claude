package com.ggym.dto;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class PlanDtos {

    private PlanDtos() {}

    public record PlanResponse(
            Long id,
            String code,
            String name,
            String marathiName,
            String tagline,
            Integer durationMonths,
            BigDecimal price,
            List<String> features,
            boolean highlighted,
            boolean active) {}

    /** Admin edits to an existing plan. */
    public record PlanUpdateRequest(
            @NotBlank @Size(max = 60) String name,
            @Size(max = 60) String marathiName,
            @Size(max = 160) String tagline,
            @NotNull @Min(1) @Max(36) Integer durationMonths,
            @NotNull @DecimalMin(value = "0.0", message = "Price can't be negative") BigDecimal price,
            List<@NotBlank @Size(max = 160) String> features,
            boolean highlighted,
            boolean active) {}
}
