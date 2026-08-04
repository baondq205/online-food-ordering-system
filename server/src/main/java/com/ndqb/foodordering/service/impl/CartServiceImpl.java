package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.CartItemResponse;
import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.exception.CartItemNotFound;
import com.ndqb.foodordering.exception.CartNotFoundException;
import com.ndqb.foodordering.exception.CustomerNotFoundException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.CartMapper;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.repository.CartItemRepository;
import com.ndqb.foodordering.repository.CartRepository;
import com.ndqb.foodordering.repository.CustomerRepository;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {
    private final CartRepository cartRepository;
    private final CustomerService customerService;
    private final DishService dishService;
    private final CartItemService cartItemService;
    private final CartMapper cartMapper;

    @Override
    public Cart getCartByCustomer(Customer customer) {
        return cartRepository.findByCustomer(customer)
                .orElseThrow(() -> new CartNotFoundException("Giỏ hảng không tồn tại"));
    }

    @Override
    public Cart getCartByUsername(String username) {
        return cartRepository.findByCustomer_User_Username(username)
                .orElseThrow(()-> new CartNotFoundException("Giỏ hàng không tồn tại"));
    }

    @Override
    @Transactional
    public CartResponse addToCart(String username, Long dishId, Integer quantity) {
        Cart cart = cartRepository.findByCustomer_User_Username(username)
                .orElseGet(() -> {
                    Customer customer = customerService.getCustomerByUserName(username);
                    Cart newCart = new Cart();
                    newCart.setCustomer(customer);
                    return cartRepository.save(newCart);
                });

        cart.getCartItems().stream()
                .filter(cartItem -> cartItem.getDish().getId().equals(dishId))
                .findFirst()
                .ifPresentOrElse(cartItem -> cartItem.setQuantity(quantity),
                        () -> {
                            Dish dish = dishService.getDishById(dishId);
                            CartItem newItem = cartItemService.addCartItemToCart(dish, cart, quantity);
                            cart.getCartItems().add(newItem);
                        });
        Cart savedCart = cartRepository.save(cart);
        return cartMapper.toResponse(savedCart);
    }

    @Override
    public CartResponse removeItem(String username, Long dishId) {
        Cart cart = this.getCartByUsername(username);
        CartItem cartItem = cart.getCartItems().stream()
                .filter(item -> item.getDish().getId().equals(dishId))
                .findFirst()
                .orElseThrow(() -> new CartItemNotFound("Món này không có trong giỏ"));

        cart.getCartItems().remove(cartItem);
        Cart savedCart = cartRepository.save(cart);
        return cartMapper.toResponse(savedCart);
    }

    @Override
    public void clearAllCart(String username) {
        Cart cart = this.getCartByUsername(username);
        cartRepository.delete(cart);
    }
}
