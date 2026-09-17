package com.ndqb.foodordering.service;

import java.math.BigDecimal;
import java.util.Map;

public interface StatService {
    Long statTotalOrder(Map<String, String> params);
    BigDecimal statRevenue(Map<String, String> params);
    Double stataverageRating(Long restaurantId);
}
