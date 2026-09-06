package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Dish;

import com.ndqb.foodordering.pojo.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DishRepository extends JpaRepository<Dish, Long>, JpaSpecificationExecutor<Dish> {
    List<Dish> findByCategory_Id(Long categoryId);
    List<Dish> findByCategory_Restaurant_Id(Long restaurantId);
    boolean existsByCategory(MenuCategory category);
    @Modifying
    @Query(value = "DELETE FROM dish WHERE id = ?1",  nativeQuery = true)
    void hardDelete(Long id);
}
