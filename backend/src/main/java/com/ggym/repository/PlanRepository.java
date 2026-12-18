package com.ggym.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ggym.entity.Plan;

public interface PlanRepository extends JpaRepository<Plan, Long> {

    Optional<Plan> findByCode(String code);

    List<Plan> findByActiveTrueOrderByDurationMonthsAsc();

    List<Plan> findAllByOrderByDurationMonthsAsc();
}
