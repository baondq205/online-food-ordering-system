package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.Customer;

import java.util.List;


public interface CartService {
    List<CartResponse> getCartsByCustomer(Customer customer);

    Cart getCartByUsername(String username);

    Cart getCartById(Long cartId);

    CartResponse updateCart(String username, Long cartId, Long dishId,  Integer quantity);

    CartResponse addOrUpdateCart(String username, Long restaurantId, Long dishId, Integer quantity);

    void deleteCartItem(Long cartId, Long cartItemId);

    void deleteAllCart(String username);

    void deleteCart(String username, Long cartId);
}
