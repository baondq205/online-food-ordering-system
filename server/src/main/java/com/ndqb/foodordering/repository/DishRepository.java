package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Dish;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface DishRepository extends JpaRepository<Dish, Long>, JpaSpecificationExecutor<Dish> {
    List<Dish> findByCategory_Id(Long categoryId);
    List<Dish> findByCategory_Restaurant_Id(Long restaurantId);
}
