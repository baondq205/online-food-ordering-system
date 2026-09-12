package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.FoodReviewRequest;
import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.FoodReviewMapper;
import com.ndqb.foodordering.pojo.FoodReview;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.repository.FoodReviewRepository;
import com.ndqb.foodordering.repository.OrderDetailRepository;
import com.ndqb.foodordering.service.CloudinaryService;
import com.ndqb.foodordering.service.FoodReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodReviewServiceImpl implements FoodReviewService {

    private final FoodReviewRepository foodReviewRepository;
    private final FoodReviewMapper foodReviewMapper;
    private final OrderDetailRepository orderDetailRepository;
    private final CloudinaryService cloudinaryService;

    @Override
    @Transactional
    public List<FoodReviewResponse> getReviewByDishId(Long dishId) {
        List<FoodReview> reviews = foodReviewRepository.findByOrderDetail_Dish_Id(dishId);
        return reviews.stream().map(foodReviewMapper:: toResponse).toList();
    }

    @Override
    @Transactional
    public FoodReviewResponse addOrUpdateReview(FoodReviewRequest request, MultipartFile image) {
        OrderDetail orderDetail = orderDetailRepository
                .findById(request.getOrderDetailId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng"));

        FoodReview review;
        if (request.getId() != null) {
            review = foodReviewRepository.findById(request.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Đánh giá không tồn tại"));
            review.setUpdatedAt(LocalDateTime.now());
        } else if (orderDetail.getFoodReview() != null) {
            review = orderDetail.getFoodReview();
            review.setUpdatedAt(LocalDateTime.now());
        } else {
            review = new FoodReview();
            review.setCreatedAt(LocalDateTime.now());
        }
        review.setOrderDetail(orderDetail);
        review.setRating(request.getRating());
        review.setComment(request.getComment());
        if (image != null && !image.isEmpty()) {
            try {
                review.setImageUrl(cloudinaryService.upLoadImage(image));
            } catch (IOException e) {
                throw new RuntimeException("Không thể upload ảnh đánh giá");
            }
        }

        FoodReview savedReview = foodReviewRepository.save(review);
        return foodReviewMapper.toResponse(savedReview);
    }

    @Override
    @Transactional
    public void deleteReview(Long id) {
        foodReviewRepository.deleteById(id);
    }
}
