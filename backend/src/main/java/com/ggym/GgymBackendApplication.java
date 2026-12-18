package com.ggym;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class GgymBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(GgymBackendApplication.class, args);
	}

}
