package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.exception.CartNotFoundException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.repository.CartItemRepository;
import com.ndqb.foodordering.repository.CartRepository;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.service.CartItemService;
import com.ndqb.foodordering.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CartItemServiceImpl implements CartItemService {
    private final CartItemRepository cartItemRepository;


    @Override
    public CartItem getCartItemById(Long cartItemId) {
        return null;
    }

    @Override
    public CartItem addCartItemToCart(Dish dish, Cart cart, Integer quantity) {
        CartItem cartItem = new CartItem();
        cartItem.setDish(dish);
        cartItem.setCart(cart);
        cartItem.setQuantity(quantity);
        return cartItemRepository.save(cartItem);
    }
}
