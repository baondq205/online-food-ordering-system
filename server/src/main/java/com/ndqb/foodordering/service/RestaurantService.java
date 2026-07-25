package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.RestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;

public interface RestaurantService {
    RestaurantResponse createRestaurant(RestaurantRequest request);
}
