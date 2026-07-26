package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.CartItemResponse;
import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.service.CartService;
import com.ndqb.foodordering.service.RedisService;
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
    private static final String CART_KEY_PREFIX = "cart:";
    private static final long CART_TTL_DAYS = 7;

    private final RedisService redisService;
    private final DishRepository dishRepository;

    @Override
    @Transactional(readOnly = true)
    public CartResponse addToCart(String username, Integer dishId, int quantity) {
        validateCartInput(username, dishId, quantity);

        Dish dish = dishRepository.findById(dishId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Món ăn không tồn tại"));
        if (!Boolean.TRUE.equals(dish.getIsAvailable())) {
            throw new IllegalStateException("Món ăn hiện không còn phục vụ");
        }

        String cartKey = buildCartKey(username);
        redisService.incrementHashValue(
                cartKey,
                dishId.toString(),
                quantity
        );
        redisService.expire(cartKey, CART_TTL_DAYS, TimeUnit.DAYS);

        return getCart(username);
    }

    @Override
    @Transactional(readOnly = true)
    public CartResponse getCart(String username) {
        validateUsername(username);

        Map<Object, Object> entries = redisService.getHashEntries(
                buildCartKey(username)
        );
        if (entries.isEmpty()) {
            return emptyCart();
        }

        Map<Integer, Integer> quantities = new LinkedHashMap<>();
        entries.forEach((dishId, quantity) -> quantities.put(
                Integer.valueOf(dishId.toString()),
                Integer.valueOf(quantity.toString())
        ));

        Map<Integer, Dish> dishesById = dishRepository
                .findAllById(quantities.keySet())
                .stream()
                .collect(Collectors.toMap(Dish::getId, Function.identity()));

        List<CartItemResponse> items = new ArrayList<>();
        int totalQuantity = 0;
        BigDecimal totalPrice = BigDecimal.ZERO;

        for (Map.Entry<Integer, Integer> entry : quantities.entrySet()) {
            Dish dish = dishesById.get(entry.getKey());
            if (dish == null) {
                continue;
            }

            int quantity = entry.getValue();
            BigDecimal subtotal = dish.getPrice()
                    .multiply(BigDecimal.valueOf(quantity));

            items.add(new CartItemResponse(
                    dish.getId(),
                    dish.getName(),
                    dish.getImageUrl(),
                    dish.getPrice(),
                    quantity,
                    subtotal
            ));
            totalQuantity += quantity;
            totalPrice = totalPrice.add(subtotal);
        }

        return new CartResponse(items, totalQuantity, totalPrice);
    }

    private String buildCartKey(String username) {
        return CART_KEY_PREFIX + username;
    }

    private void validateCartInput(String username, Integer dishId, int quantity) {
        validateUsername(username);
        if (dishId == null || dishId <= 0) {
            throw new IllegalArgumentException("Dish id must be greater than 0");
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than 0");
        }
    }

    private void validateUsername(String username) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username must not be blank");
        }
    }

    private CartResponse emptyCart() {
        return new CartResponse(List.of(), 0, BigDecimal.ZERO);
    }
}
