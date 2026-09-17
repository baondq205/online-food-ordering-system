package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.OrderRequest;
import com.ndqb.foodordering.dto.response.OrderResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;


import java.util.Map;

import com.ndqb.foodordering.enums.OrderStatus;

public interface OrderService {
    Page<OrderResponse> getOrders(Map<String, String> params, Pageable pageable);
    OrderResponse createOrder(Long customerId, OrderRequest orderRequest);
    OrderResponse cancelOrder(Long customerId, Long orderId);
    OrderResponse updateStatus(Long orderId, OrderStatus status);
    OrderResponse getOrderById(Long id);
    long countOrderByRestaurantId(Map<String, String> params);
}
