package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.Customer;


public interface CartService {
    Cart getCartByCustomer(Customer customer);
    Cart getCartByUsername(String username);
    Cart getCartById(Long cartId);
    CartResponse addToCart(String username, Long dishId, Integer quantity);
    CartResponse removeItem(String username, Long dishId);
    void clearAllCart(String username);
}
