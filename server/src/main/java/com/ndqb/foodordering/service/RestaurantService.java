package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.RegisterRestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.pojo.Restaurant;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface RestaurantService {
    Page<RestaurantResponse> getRestaurants(Map<String,String> params, Pageable pageable);

    Restaurant getRestaurantById(Long restaurantId);

    RestaurantResponse createRestaurant(RegisterRestaurantRequest request);

    RestaurantResponse approvalRestaurant(Long restaurantId, ApprovalStatus status);
}
