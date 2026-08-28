package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.FoodReviewResponse;

import java.util.List;

public interface FoodReviewService {
    List<FoodReviewResponse> getReviewByDishId(Long dishId);
}
