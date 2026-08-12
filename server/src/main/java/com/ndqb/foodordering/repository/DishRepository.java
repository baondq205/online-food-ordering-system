package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Dish;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DishRepository extends JpaRepository<Dish, Long> {
    List<Dish> findByCategory_Id(Long categoryId);
}
