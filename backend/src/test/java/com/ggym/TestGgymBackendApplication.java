package com.ggym;

import org.springframework.boot.SpringApplication;

/**
 * Starts the backend on an in-memory H2 database (the "test" profile), so the
 * app can run without MySQL. Data is lost on stop.
 *
 *   ./mvnw spring-boot:test-run
 */
public class TestGgymBackendApplication {

	public static void main(String[] args) {
		SpringApplication.from(GgymBackendApplication::main)
				.withAdditionalProfiles("test")
				.run(args);
	}

}
