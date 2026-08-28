package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.FoodReviewRequest;
import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import com.ndqb.foodordering.pojo.FoodReview;
import com.ndqb.foodordering.service.FoodReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class FoodReviewController {
    private final FoodReviewService foodReviewService;


}
