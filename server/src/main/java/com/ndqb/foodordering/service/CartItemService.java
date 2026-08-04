package com.ndqb.foodordering.service;

import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Dish;

public interface CartItemService {
    CartItem getCartItemById(Long cartItemId);
    CartItem addCartItemToCart(Dish dish, Cart cart, Integer quantity);
}
