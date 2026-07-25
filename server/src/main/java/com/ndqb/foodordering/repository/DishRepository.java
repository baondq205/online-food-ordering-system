package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Dish;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DishRepository extends JpaRepository<Dish, Integer> {
    List<Dish> findByCategory_Id(Integer categoryId);
}
