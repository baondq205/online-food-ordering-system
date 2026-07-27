package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.Customer;

import java.util.List;

public interface CartService {
    Cart getCartByCustomer(Customer customer);
    CartResponse addToCart(String username, Long dishId, Integer quantity);
}
