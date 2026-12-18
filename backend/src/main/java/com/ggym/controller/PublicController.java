package com.ggym.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ggym.config.AppProperties;
import com.ggym.dto.PlanDtos.PlanResponse;
import com.ggym.dto.ProgramDtos.Program;
import com.ggym.dto.ProgramDtos.ProgramSummary;
import com.ggym.service.PlanService;
import com.ggym.service.ProgramService;

import lombok.RequiredArgsConstructor;

/** Endpoints anyone can call without logging in. */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PublicController {

    private final PlanService planService;
    private final ProgramService programService;
    private final AppProperties props;

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "gym", props.gym().name());
    }

    @GetMapping("/plans")
    public List<PlanResponse> plans() {
        return planService.activePlans();
    }

    @GetMapping("/programs")
    public List<ProgramSummary> programs() {
        return programService.list();
    }

    @GetMapping("/programs/{slug}")
    public Program program(@PathVariable String slug) {
        return programService.get(slug);
    }
}
