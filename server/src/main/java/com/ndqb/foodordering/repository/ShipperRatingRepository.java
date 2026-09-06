package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.ShipperRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShipperRatingRepository extends JpaRepository<ShipperRating, Long> {
    Optional<ShipperRating> findByOrderId(Long orderId);

    List<ShipperRating> findByOrder_Shipper_IdOrderByCreatedAtDesc(Long shipperId);

    @Query("SELECT AVG(sr.rating) FROM ShipperRating sr WHERE sr.order.shipper.id = :shipperId")
    Double getAverageRatingByShipperId(@Param("shipperId") Long shipperId);

    Long countByOrder_Shipper_Id(Long shipperId);

    Boolean existsByOrderId(Long orderId);
}
