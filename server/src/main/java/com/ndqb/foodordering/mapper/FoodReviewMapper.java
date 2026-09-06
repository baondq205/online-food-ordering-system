package com.ndqb.foodordering.mapper;


import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import com.ndqb.foodordering.pojo.FoodReview;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface FoodReviewMapper {
    @Mapping(source = "orderDetail.order.customer.user.fullName", target = "reviewerName")
    FoodReviewResponse toResponse(FoodReview foodReview);
}
