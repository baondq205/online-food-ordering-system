package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.CartResponse;

public interface CartService {
    CartResponse addToCart(String username, Integer dishId, int quantity);

    CartResponse getCart(String username);
}
