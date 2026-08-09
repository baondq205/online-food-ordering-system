package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.OrderRequest;
import com.ndqb.foodordering.dto.response.OrderResponse;

public interface OrderService {
    OrderResponse createOrder(Long customerId, OrderRequest orderRequest);
    OrderResponse cancelOrder(Long customerId, Long orderId);
}
