package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.service.DishService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DishController {
    private final DishService dishService;

    @PostMapping("/secure/dishes")
    public ApiResponse<DishResponse> create(@RequestBody DishRequest request) {
        return ApiResponse.created("Thêm món thành công",
                dishService.createDish(request));
    }

    @GetMapping("/dishes/{id}/category")
    public ApiResponse<List<DishResponse>> list(@PathVariable("id") Integer cateId) {
        return ApiResponse.success(dishService.getDishesByCateId(cateId));
    }
}
