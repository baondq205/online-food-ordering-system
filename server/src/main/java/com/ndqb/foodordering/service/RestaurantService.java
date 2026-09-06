package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.RegisterRestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.pojo.Restaurant;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.ndqb.foodordering.dto.request.RestaurantUpdateRequest;
import org.springframework.web.multipart.MultipartFile;

public interface RestaurantService {
    Page<RestaurantResponse> getRestaurants(Map<String,String> params, Pageable pageable);

    Restaurant getRestaurantById(Long restaurantId);

    RestaurantResponse getRestaurantId(Long id);

    RestaurantResponse getRestaurantByUsername(String username);

    RestaurantResponse createRestaurant(RegisterRestaurantRequest request);

    RestaurantResponse createRestaurant(RegisterRestaurantRequest request, MultipartFile image);

    RestaurantResponse approvalRestaurant(Long restaurantId, String status);

    RestaurantResponse updateRestaurant(String username, RestaurantUpdateRequest request, MultipartFile image);

    RestaurantResponse updateStatus(String username, Boolean isOpen);
}
