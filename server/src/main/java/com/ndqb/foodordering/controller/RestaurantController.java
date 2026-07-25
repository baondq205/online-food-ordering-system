package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.RestaurantRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.service.RestaurantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RestaurantController {
    private final RestaurantService restaurantService;

    @GetMapping("/secure/restaurants")
    public ApiResponse<List<RestaurantResponse>> list(@RequestParam Map<String, String> params) {
        return null;
    }

    @PostMapping("/secure/restaurants")
    public ApiResponse<RestaurantResponse> create(@Valid @RequestBody RestaurantRequest request) {
        return ApiResponse.created("Đăng kí quán thành công",
                restaurantService.createRestaurant(request));
    }

    @PatchMapping("/secure/restaurants/{id}/approval")
    public ApiResponse<RestaurantResponse> approval(@PathVariable("id") Integer id,
                                                    @RequestParam ApprovalStatus status) {
        return ApiResponse.success(restaurantService.approvalRestaurant(id,status));
    }

}
