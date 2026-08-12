package com.ndqb.foodordering.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ndqb.foodordering.pojo.DeliveryPricing;

public interface DeliveryPricingRepository extends JpaRepository<DeliveryPricing, Long> {
    Optional<DeliveryPricing> findByIsActive(Boolean isActive);
}
