package com.ggym.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ggym.dto.SubscriptionDtos.MemberCardResponse;
import com.ggym.dto.SubscriptionDtos.SubscribeRequest;
import com.ggym.security.CurrentUser;
import com.ggym.service.SubscriptionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Member-only endpoints. */
@RestController
@RequestMapping("/api/subscriptions")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MemberCardResponse subscribe(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody SubscribeRequest req) {
        return subscriptionService.subscribe(CurrentUser.id(jwt), req.planId());
    }

    @GetMapping("/me/card")
    public MemberCardResponse myCard(@AuthenticationPrincipal Jwt jwt) {
        return subscriptionService.activeCard(CurrentUser.id(jwt));
    }

    @GetMapping("/me")
    public List<MemberCardResponse> myHistory(@AuthenticationPrincipal Jwt jwt) {
        return subscriptionService.history(CurrentUser.id(jwt));
    }
}
