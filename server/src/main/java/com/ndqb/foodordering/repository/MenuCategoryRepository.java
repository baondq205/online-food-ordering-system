package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Long> {
    Optional<List<MenuCategory>> findByRestaurant_Id(Long restaurantId);
}
