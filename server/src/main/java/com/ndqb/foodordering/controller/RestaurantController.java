package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.RegisterRestaurantRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.mapper.RestaurantMapper;
import com.ndqb.foodordering.service.MenuCategoryService;
import com.ndqb.foodordering.service.RestaurantService;
import com.ndqb.foodordering.utils.PageableUtil;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/restaurants")
@RequiredArgsConstructor
public class RestaurantController {
    private final RestaurantService restaurantService;
    private final MenuCategoryService menuCategoryService;
    private final RestaurantMapper restaurantMapper;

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

    @GetMapping("/info")
    public ApiResponse<RestaurantResponse> retrieve(Principal principal) {
        return ApiResponse.success(restaurantService.getRestaurantByUsername(principal.getName()));
    }

    @GetMapping("/{id}")
    public ApiResponse<RestaurantResponse> retrieve(@PathVariable Long id) {
        return ApiResponse.success("Tải dữ liệu quán ăn thành công",
                restaurantService.getRestaurantId(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RestaurantResponse> create(@Valid @RequestBody RegisterRestaurantRequest request) {
        return ApiResponse.created("Đăng kí quán thành công",
                restaurantService.createRestaurant(request));
    }

    @PatchMapping("/{id}/approval")
    public ApiResponse<RestaurantResponse> approval(@PathVariable Long id, @RequestParam String status) {
        return ApiResponse.success(restaurantService.approvalRestaurant(id, status));
    }

    @GetMapping("/{id}/categories")
    public ApiResponse<List<MenuCategoryResponse>> list(@PathVariable Long id) {
        return ApiResponse.success(menuCategoryService.getCategoryByRestaurantId(id));
    }

 
}
