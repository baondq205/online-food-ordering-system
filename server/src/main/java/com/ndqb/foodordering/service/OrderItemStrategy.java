package com.ndqb.foodordering.service;

import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.pojo.Restaurant;

import java.math.BigDecimal;

public interface OrderItemStrategy {
    ItemType getType();
    OrderableItem findItem(Long itemId);
    Restaurant getRestaurant(OrderableItem item);
    Restaurant getRestaurant(OrderDetail orderDetail);
    boolean matches(CartItem cartItem, Long itemId);
    void attachToCartItem(CartItem cartItem, OrderableItem item);
    BigDecimal getCartItemPrice(CartItem cartItem);
    BigDecimal getOrderDetailPrice(OrderDetail orderDetail);
    OrderDetail createOrderDetail(CartItem cartItem, Order order);
    void updateQuantitySold(OrderDetail orderDetail);
}
