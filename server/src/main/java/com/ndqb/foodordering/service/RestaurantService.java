package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.RestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.pojo.Restaurant;

import java.util.List;

public interface RestaurantService {
    List<RestaurantResponse> getRestaurants();
    Restaurant getRestaurantById(Integer restaurantId);
    RestaurantResponse createRestaurant(RestaurantRequest request);
    RestaurantResponse approvalRestaurant(Integer restaurantId, ApprovalStatus status);
}
