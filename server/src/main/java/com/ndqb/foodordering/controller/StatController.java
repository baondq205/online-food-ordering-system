package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.service.StatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin
@RequiredArgsConstructor
public class StatController {
    private final StatService statService;

    @GetMapping("/orders")
    public ApiResponse<Long> statTotalOrder(@RequestParam Map<String, String> params) {
        long totalOrder = statService.statTotalOrder(params);
        return ApiResponse.success(totalOrder);
    }

    @GetMapping("/revenue")
    public ApiResponse<BigDecimal> statRevenue(@RequestParam Map<String, String> params) {
        BigDecimal totalRevenue = statService.statRevenue(params);
        return ApiResponse.success(totalRevenue);
    }

    @GetMapping("/rating/{restaurantId}")
    public ApiResponse<Double> statRevenue(@PathVariable Long restaurantId) {
        Double avgRating = Math.round(statService.stataverageRating(restaurantId) * 10.0) / 10.0;;

        return ApiResponse.success(avgRating);
    }
}
