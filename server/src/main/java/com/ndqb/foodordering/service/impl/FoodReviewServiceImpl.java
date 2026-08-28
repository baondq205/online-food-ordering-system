package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import com.ndqb.foodordering.mapper.FoodReviewMapper;
import com.ndqb.foodordering.pojo.FoodReview;
import com.ndqb.foodordering.repository.FoodReviewRepository;
import com.ndqb.foodordering.service.FoodReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodReviewServiceImpl implements FoodReviewService {

    private final FoodReviewRepository foodReviewRepository;
    private final FoodReviewMapper foodReviewMapper;

    @Override
    @Transactional
    public List<FoodReviewResponse> getReviewByDishId(Long dishId) {
        List<FoodReview> reviews = foodReviewRepository.findByOrderDetail_Dish_Id(dishId);
        return reviews.stream().map(foodReviewMapper:: toResponse).toList();
    }
}
