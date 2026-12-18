package com.ggym.config;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.ggym.entity.Plan;
import com.ggym.entity.Role;
import com.ggym.entity.User;
import com.ggym.repository.PlanRepository;
import com.ggym.repository.UserRepository;

import lombok.RequiredArgsConstructor;

/** Creates the admin account and the default plans on first start. */
@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository users;
    private final PlanRepository plans;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties props;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedAdmin();
        seedPlans();
    }

    private void seedAdmin() {
        AppProperties.Admin admin = props.admin();
        if (users.existsByEmailIgnoreCase(admin.email())) {
            return;
        }
        users.save(User.builder()
                .name(admin.name())
                .email(admin.email().toLowerCase())
                .password(passwordEncoder.encode(admin.password()))
                .role(Role.ADMIN)
                .build());
        log.info("Created admin account {}", admin.email());
    }

    private record PlanSeed(Plan plan, List<String> originalFeatures) {}

    /**
     * Adds missing plans. Existing plans keep whatever the admin set; only plans whose
     * features are still the first version's defaults are moved to the current list.
     */
    private void seedPlans() {
        for (PlanSeed seed : defaultPlans()) {
            Plan wanted = seed.plan();
            plans.findByCode(wanted.getCode()).ifPresentOrElse(existing -> {
                if (List.copyOf(existing.getFeatures()).equals(seed.originalFeatures())) {
                    existing.setFeatures(new ArrayList<>(wanted.getFeatures()));
                    log.info("Updated default features for plan {}", existing.getCode());
                }
            }, () -> {
                plans.save(wanted);
                log.info("Seeded plan {}", wanted.getCode());
            });
        }
    }

    private List<PlanSeed> defaultPlans() {
        return List.of(
                new PlanSeed(
                        Plan.builder()
                                .code("MAVLA").name("Mavla").marathiName("मावळा")
                                .tagline("One month to find your rhythm on the floor.")
                                .durationMonths(1).price(new BigDecimal("1199"))
                                .features(new ArrayList<>(List.of(
                                        "Full access to the strength floor",
                                        "Cardio arena during all opening hours",
                                        "Locker and shower access",
                                        "Member I-card with QR code",
                                        "Live chat with the gym team",
                                        "First-day tour and machine walkthrough")))
                                .build(),
                        List.of(
                                "Full access to the strength floor",
                                "Cardio arena, 6 am to 10 pm",
                                "Locker and shower access",
                                "Bulking, cutting and cardio guides")),
                new PlanSeed(
                        Plan.builder()
                                .code("SARDAR").name("Sardar").marathiName("सरदार")
                                .tagline("Three months: long enough to see the change.")
                                .durationMonths(3).price(new BigDecimal("2999"))
                                .highlighted(true)
                                .features(new ArrayList<>(List.of(
                                        "Everything in Mavla",
                                        "One personal training session each month",
                                        "Monthly body-composition check",
                                        "Workout plan written for your goal",
                                        "Weekend mallakhamb and akhada sessions",
                                        "Steam room after training",
                                        "One guest pass each month")))
                                .build(),
                        List.of(
                                "Everything in Mavla",
                                "One personal training session each month",
                                "Monthly body-composition check",
                                "Steam room after training")),
                new PlanSeed(
                        Plan.builder()
                                .code("SENAPATI").name("Senapati").marathiName("सेनापती")
                                .tagline("A full year of training, with a coach in your corner.")
                                .durationMonths(12).price(new BigDecimal("9999"))
                                .features(new ArrayList<>(List.of(
                                        "Everything in Sardar",
                                        "Four personal training sessions each month",
                                        "Diet plan reviewed by a coach every quarter",
                                        "Your own named coach",
                                        "Pause your membership for up to 30 days",
                                        "Gym T-shirt and shaker when you join",
                                        "Guided fort trek twice a year")))
                                .build(),
                        List.of(
                                "Everything in Sardar",
                                "Four personal training sessions each month",
                                "Diet reviewed by a coach every quarter",
                                "Pause your membership for up to 30 days",
                                "Four guest passes")));
    }
}
