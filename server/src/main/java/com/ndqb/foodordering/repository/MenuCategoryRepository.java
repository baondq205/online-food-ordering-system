package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Long> {
    Optional<List<MenuCategory>> findByRestaurant_Id(Long restaurantId);

    @Modifying
    @Query(value = "DELETE FROM menu_category WHERE id = ?1",  nativeQuery = true)
    void hardDeleteById(Long id);
}