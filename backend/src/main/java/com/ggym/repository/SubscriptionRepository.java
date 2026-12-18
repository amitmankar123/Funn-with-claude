package com.ggym.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.ggym.entity.Subscription;
import com.ggym.entity.SubscriptionStatus;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    List<Subscription> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Subscription> findFirstByUserIdAndStatusAndEndDateGreaterThanEqualOrderByEndDateDesc(
            Long userId, SubscriptionStatus status, LocalDate today);

    @Query("select s from Subscription s join fetch s.user order by s.createdAt desc")
    List<Subscription> findAllWithUser();

    @Query("select coalesce(sum(s.amountPaid), 0) from Subscription s")
    BigDecimal totalRevenue();

    long countByStatusAndEndDateGreaterThanEqual(SubscriptionStatus status, LocalDate today);

    void deleteByUserId(Long userId);
}
