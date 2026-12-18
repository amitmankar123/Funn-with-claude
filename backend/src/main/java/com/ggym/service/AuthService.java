package com.ggym.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ggym.dto.AuthDtos.AuthResponse;
import com.ggym.dto.AuthDtos.LoginRequest;
import com.ggym.dto.AuthDtos.RegisterRequest;
import com.ggym.entity.Role;
import com.ggym.entity.User;
import com.ggym.exception.ApiException;
import com.ggym.repository.UserRepository;
import com.ggym.security.JwtService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String BAD_CREDENTIALS = "Email or password is incorrect.";

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists. Log in instead.");
        }
        User user = users.save(User.builder()
                .name(req.name().trim())
                .age(req.age())
                .email(email)
                .password(passwordEncoder.encode(req.password()))
                .role(Role.CUSTOMER)
                .build());
        return issue(user);
    }

    /** Member login. Admin accounts must use the admin login. */
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        return issue(authenticate(req, Role.CUSTOMER));
    }

    @Transactional(readOnly = true)
    public AuthResponse adminLogin(LoginRequest req) {
        return issue(authenticate(req, Role.ADMIN));
    }

    private User authenticate(LoginRequest req, Role expectedRole) {
        User user = users.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPassword()))
                .orElseThrow(() -> ApiException.unauthorized(BAD_CREDENTIALS));
        if (user.getRole() != expectedRole) {
            throw ApiException.unauthorized(BAD_CREDENTIALS);
        }
        return user;
    }

    private AuthResponse issue(User user) {
        JwtService.IssuedToken token = jwtService.issue(user);
        return new AuthResponse(token.value(), token.expiresAt(), Mappers.toUser(user));
    }
}
