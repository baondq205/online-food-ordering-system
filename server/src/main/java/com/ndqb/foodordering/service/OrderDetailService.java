package com.ndqb.foodordering.service;

import java.util.List;

import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;

public interface OrderDetailService {
    List<OrderDetail> createOrderDetail(Cart cart, Order order);
}
