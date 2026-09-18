package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.BestSellerDishResponse;
import com.ndqb.foodordering.dto.response.DailyOrderResponse;
import com.ndqb.foodordering.dto.response.MonthlyRevenueResponse;
import com.ndqb.foodordering.service.StatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin
@RequiredArgsConstructor
public class StatController {
    private final StatService statService;

    @GetMapping("/orders")
    public ApiResponse<Long> statTotalOrder(@RequestParam Map<String, String> params) {
        try {
            long totalOrder = statService.statTotalOrder(params);
            return ApiResponse.success(totalOrder);
        } catch (Exception e) {
            return ApiResponse.success(0L);
        }
    }

    @GetMapping("/revenue")
    public ApiResponse<BigDecimal> statRevenue(@RequestParam Map<String, String> params) {
        try {
            BigDecimal totalRevenue = statService.statRevenue(params);
            return ApiResponse.success(totalRevenue != null ? totalRevenue : BigDecimal.ZERO);
        } catch (Exception e) {
            return ApiResponse.success(BigDecimal.ZERO);
        }
    }

    @GetMapping("/rating/{restaurantId}")
    public ApiResponse<Double> statRating(@PathVariable Long restaurantId) {
        try {
            Double avgRating = statService.stataverageRating(restaurantId);
            if (avgRating == null) {
                return ApiResponse.success(0.0);
            }
            return ApiResponse.success(Math.round(avgRating * 10.0) / 10.0);
        } catch (Exception e) {
            return ApiResponse.success(0.0);
        }
    }

    @GetMapping("/daily-orders")
    public ApiResponse<List<DailyOrderResponse>> statDailyOrders(@RequestParam Long restaurantId,
                                                                 @RequestParam int month,
                                                                 @RequestParam int year) {
        try {
            List<DailyOrderResponse> data = statService.statDailyOrder(restaurantId, month, year);
            return ApiResponse.success(data != null ? data : Collections.emptyList());
        } catch (Exception e) {
            return ApiResponse.success(Collections.emptyList());
        }
    }

    @GetMapping("/best-seller")
    public ApiResponse<List<BestSellerDishResponse>> statBestSeller(@RequestParam Long restaurantId) {
        try {
            List<BestSellerDishResponse> res = statService.statBestSellerDish(restaurantId);
            return ApiResponse.success(res != null ? res : Collections.emptyList());
        } catch (Exception e) {
            return ApiResponse.success(Collections.emptyList());
        }
    }

    @GetMapping("/monthly-revenue")
    public ApiResponse<List<MonthlyRevenueResponse>> statMonthlyRevenue(@RequestParam Long restaurantId,
                                                                        @RequestParam int year) {
        try {
            List<MonthlyRevenueResponse> data = statService.statMonthlyRevenue(restaurantId, year);
            return ApiResponse.success(data != null ? data : Collections.emptyList());
        } catch (Exception e) {
            List<MonthlyRevenueResponse> fallback = new ArrayList<>();
            for (int m = 1; m <= 12; m++) {
                fallback.add(new MonthlyRevenueResponse(m, BigDecimal.ZERO));
            }
            return ApiResponse.success(fallback);
        }
    }
}
