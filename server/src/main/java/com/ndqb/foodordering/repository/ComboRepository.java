package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Combo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ComboRepository extends JpaRepository<Combo, Long> {
    List<Combo> findByRestaurant_IdAndIsActiveTrueOrderByIdDesc(Long restaurantId);

    Optional<Combo> findByIdAndIsActiveTrue(Long id);

    boolean existsByComboItems_Dish_Id(Long dishId);

    boolean existsByComboItems_Dish_IdAndIsActiveTrue(Long dishId);
}
