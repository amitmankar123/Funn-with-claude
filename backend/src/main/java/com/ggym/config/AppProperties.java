package com.ggym.config;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Typed view of the "app.*" settings in application.yml. */
@ConfigurationProperties(prefix = "app")
public record AppProperties(Jwt jwt, Admin admin, Cors cors, Gym gym) {

    public record Jwt(String secret, long expirationMinutes) {}

    public record Admin(String name, String email, String password) {}

    public record Cors(List<String> allowedOrigins) {}

    public record Gym(String name, String memberCodePrefix) {}
}
