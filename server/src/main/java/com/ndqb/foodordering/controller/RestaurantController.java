package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.RestaurantRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.service.RestaurantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RestaurantController {
    private final RestaurantService restaurantService;

    @PostMapping("/secure/restaurants")
    public ApiResponse<RestaurantResponse> create(@Valid @RequestBody RestaurantRequest request) {
        return ApiResponse.created("Đăng kí quán thành công",
                restaurantService.createRestaurant(request));
    }

}
