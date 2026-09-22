package com.ndqb.foodordering.service.impl;

import java.util.ArrayList;
import java.util.List;

import com.ndqb.foodordering.enums.ItemType;
import org.springframework.stereotype.Service;

import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.service.OrderItemStrategy;
import com.ndqb.foodordering.service.OrderItemStrategyRegistry;
import com.ndqb.foodordering.service.OrderDetailService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderDetailServiceImpl implements OrderDetailService {
    private final OrderItemStrategyRegistry strategyRegistry;

    @Override
    public List<OrderDetail> createOrderDetail(Cart cart, Order order) {
        List<OrderDetail> orderDetails = new ArrayList<>();
        for (CartItem cartItem : cart.getCartItems()) {
            ItemType itemType = cartItem.getItemType() != null
                    ? cartItem.getItemType()
                    : ItemType.DISH;
            OrderItemStrategy strategy = strategyRegistry.get(itemType);
            orderDetails.add(strategy.createOrderDetail(cartItem, order));
        }
        return orderDetails;
    }

}
