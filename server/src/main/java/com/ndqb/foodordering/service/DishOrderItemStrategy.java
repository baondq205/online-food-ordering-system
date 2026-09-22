package com.ndqb.foodordering.service;

import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.pojo.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class DishOrderItemStrategy implements OrderItemStrategy {
    private final DishService dishService;

    @Override
    public ItemType getType() {
        return ItemType.DISH;
    }

    @Override
    public OrderableItem findItem(Long itemId) {
        return dishService.getDishById(itemId);
    }

    @Override
    public Restaurant getRestaurant(OrderableItem item) {
        Dish dish = (Dish) item;
        return dish.getCategory().getRestaurant();
    }

    @Override
    public Restaurant getRestaurant(OrderDetail orderDetail) {
        return orderDetail.getDish().getCategory().getRestaurant();
    }

    @Override
    public boolean matches(CartItem cartItem, Long itemId) {
        return (cartItem.getItemType() == null || cartItem.getItemType() == ItemType.DISH)
                && cartItem.getDish() != null
                && cartItem.getDish().getId().equals(itemId);
    }

    @Override
    public void attachToCartItem(CartItem cartItem, OrderableItem item) {
        cartItem.setItemType(ItemType.DISH);
        cartItem.setDish((Dish) item);
        cartItem.setCombo(null);
    }

    @Override
    public BigDecimal getCartItemPrice(CartItem cartItem) {
        return cartItem.getDish().getPrice();
    }

    @Override
    public BigDecimal getOrderDetailPrice(OrderDetail orderDetail) {
        return orderDetail.getUnitPrice() != null
                ? orderDetail.getUnitPrice()
                : orderDetail.getDish().getPrice();
    }

    @Override
    public OrderDetail createOrderDetail(CartItem cartItem, Order order) {
        Dish dish = cartItem.getDish();

        OrderDetail orderDetail = new OrderDetail();
        orderDetail.setItemType(ItemType.DISH);
        orderDetail.setDish(dish);
        orderDetail.setCombo(null);
        orderDetail.setQuantity(cartItem.getQuantity());
        orderDetail.setUnitPrice(dish.getPrice());
        orderDetail.setOrder(order);

        return orderDetail;
    }

    @Override
    public void updateQuantitySold(OrderDetail orderDetail) {
        dishService.updateQuantitySold(orderDetail.getDish().getId(),
                orderDetail.getQuantity());
    }
}
