package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.RegisterRestaurantRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.service.RestaurantService;
import com.ndqb.foodordering.utils.PageableUtil;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/restaurants")
@RequiredArgsConstructor
public class RestaurantController {
    private final RestaurantService restaurantService;

    @GetMapping
    public ApiResponse<Page<RestaurantResponse>> list(
            @RequestParam Map<String, String> params,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Pageable pageable = PageableUtil.creatPageable(page, size, sortBy, sortDir);

        return ApiResponse.success(restaurantService.getRestaurants(params, pageable));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RestaurantResponse> create(@Valid @RequestBody RegisterRestaurantRequest request) {
        return ApiResponse.created("Đăng kí quán thành công",
                restaurantService.createRestaurant(request));
    }

    @PutMapping("/{id}/approval")
    public ApiResponse<RestaurantResponse> approval(@PathVariable Long id, @RequestParam ApprovalStatus status) {
        return ApiResponse.success(restaurantService.approvalRestaurant(id, status));
    }

}
