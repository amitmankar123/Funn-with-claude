package com.ggym.dto;

import java.time.Instant;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Request/response shapes for registration and login. */
public final class AuthDtos {

    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank(message = "Enter your name")
            @Size(min = 2, max = 60, message = "Name must be 2 to 60 characters") String name,
            @NotNull(message = "Enter your age")
            @Min(value = 14, message = "You must be at least 14 to join")
            @Max(value = 90, message = "Enter an age of 90 or below") Integer age,
            @NotBlank(message = "Enter your email")
            @Email(message = "Enter a valid email address")
            @Size(max = 120) String email,
            @NotBlank(message = "Enter a password")
            @Size(min = 8, max = 64, message = "Password must be 8 to 64 characters") String password) {}

    public record LoginRequest(
            @NotBlank(message = "Enter your email") @Email(message = "Enter a valid email address") String email,
            @NotBlank(message = "Enter your password") String password) {}

    public record UserResponse(Long id, String name, Integer age, String email, String role, Instant joinedAt) {}

    public record AuthResponse(String token, Instant expiresAt, UserResponse user) {}
}
