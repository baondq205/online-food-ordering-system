package com.ndqb.foodordering.service.impl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ndqb.foodordering.dto.request.OrderRequest;
import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.mapper.OrderMapper;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.repository.OrderDetailRepository;
import com.ndqb.foodordering.repository.OrderRepository;
import com.ndqb.foodordering.service.CartService;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.OrderService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CustomerService customerService;
    private final CartService cartService;
    private final OrderDetailRepository orderDetailRepository;
    private final OrderMapper orderMapper;

    @Override
    @Transactional
    public OrderResponse createOrder(Long customerId, OrderRequest orderRequest) {
        Customer customer = customerService.getCustomerById(customerId);
        Cart cart = cartService.getCartById(orderRequest.getCartId());
    
        if (!validateCart(customer, cart)) {
            throw new ForbiddenExcepition("Khách hàng không sở hữu giỏ hàng này");
        }

        Order order = new Order();
        order.setCustomer(customer);
        orderRepository.save(order);

        List<OrderDetail> orderDetails =  createOrderDetail(cart, order);       
        order.setOrderDetails(orderDetails);
        order.setOrderedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);
        return orderMapper.toResponse(savedOrder);
    }

    private Boolean validateCart(Customer customer, Cart cart) {
        return customer.getCart().getId() == cart.getId();
    } 

    private List<OrderDetail> createOrderDetail(Cart cart, Order order) {
        List<OrderDetail> orderDetails = new ArrayList<>();
        for (CartItem cartItem : cart.getCartItems()) {
            OrderDetail orderDetail = new OrderDetail();
            orderDetail.setDish(cartItem.getDish());
            orderDetail.setQuantity(cartItem.getQuantity());
            orderDetail.setOrder(order);
            orderDetailRepository.save(orderDetail);
            orderDetails.add(orderDetail);
        }
        return orderDetails;
    }

}
