package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.FoodReviewRequest;
import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface FoodReviewService {
    List<FoodReviewResponse> getReviewByDishId(Long dishId);
    FoodReviewResponse addOrUpdateReview(FoodReviewRequest foodReviewRequest, MultipartFile image);
    void deleteReview(Long id);
}
