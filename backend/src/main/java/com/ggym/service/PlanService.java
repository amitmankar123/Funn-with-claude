package com.ggym.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ggym.dto.PlanDtos.PlanResponse;
import com.ggym.dto.PlanDtos.PlanUpdateRequest;
import com.ggym.entity.Plan;
import com.ggym.exception.ApiException;
import com.ggym.repository.PlanRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PlanService {

    private final PlanRepository plans;

    @Transactional(readOnly = true)
    public List<PlanResponse> activePlans() {
        return plans.findByActiveTrueOrderByDurationMonthsAsc().stream().map(Mappers::toPlan).toList();
    }

    @Transactional(readOnly = true)
    public List<PlanResponse> allPlans() {
        return plans.findAllByOrderByDurationMonthsAsc().stream().map(Mappers::toPlan).toList();
    }

    @Transactional
    public PlanResponse update(Long id, PlanUpdateRequest req) {
        Plan plan = plans.findById(id).orElseThrow(() -> ApiException.notFound("Plan not found."));
        plan.setName(req.name().trim());
        plan.setMarathiName(req.marathiName());
        plan.setTagline(req.tagline());
        plan.setDurationMonths(req.durationMonths());
        plan.setPrice(req.price());
        plan.setFeatures(new ArrayList<>(req.features() == null ? List.of() : req.features()));
        plan.setHighlighted(req.highlighted());
        plan.setActive(req.active());
        return Mappers.toPlan(plan);
    }
}
