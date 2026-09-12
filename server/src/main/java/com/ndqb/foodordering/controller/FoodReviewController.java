package com.ndqb.foodordering.controller;

import com.cloudinary.Api;
import com.ndqb.foodordering.aspect.annotation.CheckPermission;
import com.ndqb.foodordering.dto.request.FoodReviewRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import com.ndqb.foodordering.pojo.FoodReview;
import com.ndqb.foodordering.service.FoodReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;


@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class FoodReviewController {
    private final FoodReviewService foodReviewService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @CheckPermission({ "CREATE_REVIEW" })
    public ApiResponse<FoodReviewResponse> create(@ModelAttribute FoodReviewRequest foodReviewRequest,
                                                  @RequestParam(value = "image", required = false) MultipartFile image ) {
        return ApiResponse.created("Đánh giá thành công",
                foodReviewService.addOrUpdateReview(foodReviewRequest, image));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @CheckPermission({ "UPDATE_REVIEW" })
    public ApiResponse<FoodReviewResponse> updateReview(@PathVariable Long id,
                                                        @ModelAttribute FoodReviewRequest foodReviewRequest,
                                                        @RequestParam(value = "image", required = false) MultipartFile image ) {
        foodReviewRequest.setId(id);
        return ApiResponse.success("Cập nhật đánh giá thành công",
                foodReviewService.addOrUpdateReview(foodReviewRequest, image));
    }
}
