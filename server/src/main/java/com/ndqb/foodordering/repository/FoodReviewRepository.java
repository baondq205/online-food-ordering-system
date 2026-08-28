package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import com.ndqb.foodordering.pojo.FoodReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoodReviewRepository extends JpaRepository<FoodReview, Long> {
    List<FoodReview> findByOrderDetail_Dish_Id(Long dishId);
}
