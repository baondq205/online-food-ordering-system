package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.repository.CartItemRepository;
import com.ndqb.foodordering.service.CartItemService;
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
        cartItem.setItemType(ItemType.DISH);
        cartItem.setCart(cart);
        cartItem.setQuantity(quantity);
        return cartItemRepository.save(cartItem);
    }
}
