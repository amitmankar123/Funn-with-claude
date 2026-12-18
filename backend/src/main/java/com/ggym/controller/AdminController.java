package com.ggym.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ggym.dto.AdminDtos.MemberRow;
import com.ggym.dto.AdminDtos.StatsResponse;
import com.ggym.dto.PlanDtos.PlanResponse;
import com.ggym.dto.PlanDtos.PlanUpdateRequest;
import com.ggym.dto.SubscriptionDtos.MemberCardResponse;
import com.ggym.service.AdminService;
import com.ggym.service.PlanService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Admin panel endpoints. Requires ROLE_ADMIN (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final PlanService planService;

    @GetMapping("/stats")
    public StatsResponse stats() {
        return adminService.stats();
    }

    @GetMapping("/members")
    public List<MemberRow> members(@RequestParam(required = false) String search) {
        return adminService.members(search);
    }

    @DeleteMapping("/members/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMember(@PathVariable Long id) {
        adminService.deleteMember(id);
    }

    @GetMapping("/subscriptions")
    public List<MemberCardResponse> subscriptions() {
        return adminService.subscriptions();
    }

    @PatchMapping("/subscriptions/{id}/cancel")
    public MemberCardResponse cancel(@PathVariable Long id) {
        return adminService.cancelSubscription(id);
    }

    @GetMapping("/plans")
    public List<PlanResponse> plans() {
        return planService.allPlans();
    }

    @PutMapping("/plans/{id}")
    public PlanResponse updatePlan(@PathVariable Long id, @Valid @RequestBody PlanUpdateRequest req) {
        return planService.update(id, req);
    }
}
