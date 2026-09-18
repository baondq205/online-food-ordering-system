package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.BestSellerDishResponse;
import com.ndqb.foodordering.dto.response.DailyOrderResponse;
import com.ndqb.foodordering.dto.response.MonthlyRevenueResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface StatService {
    Long statTotalOrder(Map<String, String> params);

    BigDecimal statRevenue(Map<String, String> params);

    Double stataverageRating(Long restaurantId);

    List<DailyOrderResponse> statDailyOrder(Long restaurantId, int mount, int year);

    List<BestSellerDishResponse> statBestSellerDish(Long restaurantId);

    List<MonthlyRevenueResponse> statMonthlyRevenue(Long restaurantId, int year);
}
