package com.ndqb.foodordering.service;

import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.*;
import com.ndqb.foodordering.repository.ComboRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class ComboOrderStrategy implements OrderItemStrategy {
    private final ComboRepository comboRepository;
    private final DishService dishService;

    @Override
    public ItemType getType() {
        return ItemType.COMBO;
    }

    @Override
    public OrderableItem findItem(Long itemId) {
        Combo combo = comboRepository.findByIdAndIsActiveTrue(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Combo không tồn tại"));
        boolean isAvailable = combo.getComboItems().stream()
                .allMatch(item -> Boolean.TRUE.equals(item.getDish().getIsAvailable()));
        if (!isAvailable) {
            throw new IllegalStateException("Combo hiện có món tạm hết");
        }
        return combo;
    }

    @Override
    public Restaurant getRestaurant(OrderableItem item) {
        Combo combo = (Combo) item;
        return combo.getRestaurant();
    }

    @Override
    public Restaurant getRestaurant(OrderDetail orderDetail) {
        return orderDetail.getCombo().getRestaurant();
    }

    @Override
    public boolean matches(CartItem cartItem, Long itemId) {
        return cartItem.getItemType() == ItemType.COMBO
                && cartItem.getCombo() != null
                && cartItem.getCombo().getId().equals(itemId);
    }

    @Override
    public void attachToCartItem(CartItem cartItem, OrderableItem item) {
        cartItem.setItemType(ItemType.COMBO);
        cartItem.setCombo((Combo) item);
        cartItem.setDish(null);
    }

    @Override
    public BigDecimal getCartItemPrice(CartItem cartItem) {
        return cartItem.getCombo().getPrice();
    }

    @Override
    public BigDecimal getOrderDetailPrice(OrderDetail orderDetail) {
        return orderDetail.getUnitPrice() != null
                ? orderDetail.getUnitPrice()
                : orderDetail.getCombo().getPrice();
    }

    @Override
    public OrderDetail createOrderDetail(CartItem cartItem, Order order) {
        Combo combo = cartItem.getCombo();
        if (!Boolean.TRUE.equals(combo.getIsActive())) {
            throw new IllegalStateException("Combo không còn được bán");
        }
        boolean isAvailable = combo.getComboItems().stream()
                .allMatch(item -> Boolean.TRUE.equals(item.getDish().getIsAvailable()));
        if (!isAvailable) {
            throw new IllegalStateException("Combo hiện có món tạm hết");
        }

        OrderDetail orderDetail = new OrderDetail();

        orderDetail.setItemType(ItemType.COMBO);
        orderDetail.setCombo(combo);
        orderDetail.setDish(null);
        orderDetail.setQuantity(cartItem.getQuantity());
        orderDetail.setUnitPrice(combo.getPrice());
        orderDetail.setOrder(order);

        return orderDetail;
    }

    @Override
    public void updateQuantitySold(OrderDetail orderDetail) {
        for (ComboItem comboItem : orderDetail.getCombo().getComboItems()) {
            int soldQuantity = orderDetail.getQuantity() * comboItem.getQuantity();
            dishService.updateQuantitySold(comboItem.getDish().getId(), soldQuantity);
        }
    }
}
