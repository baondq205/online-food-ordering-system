package com.ndqb.foodordering.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ndqb.foodordering.dto.request.OrderRequest;
import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.exception.OrderCancellationException;
import com.ndqb.foodordering.exception.OrderNotCompleteException;
import com.ndqb.foodordering.exception.OrderNotFoundException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.OrderMapper;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.DeliveryPricing;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.repository.DeliveryPricingRepository;
import com.ndqb.foodordering.repository.OrderRepository;
import com.ndqb.foodordering.service.CartService;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.OrderDetailService;
import com.ndqb.foodordering.service.OrderService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final DeliveryPricingRepository deliveryPricingRepository;

    private final OrderDetailService orderDetailService;
    private final CustomerService customerService;
    private final CartService cartService;

    private final OrderMapper orderMapper;

    @Override
    @Transactional
    public OrderResponse createOrder(Long customerId, OrderRequest request) {
        Customer customer = customerService.getCustomerById(customerId);
        Cart cart = cartService.getCartById(request.getCartId());

        if (!validateCart(customer, cart)) {
            throw new ForbiddenExcepition("Khách hàng không sở hữu giỏ hàng này");
        }

        if (orderRepository.existsByCustomerAndStatusNotIn(
                customer, List.of(OrderStatus.COMPLETED, OrderStatus.CANCELLED))) {
            throw new OrderNotCompleteException("Bạn đang có một đơn hàng chưa hoàn tất");
        }

        Order order = new Order();
        order.setCustomer(customer);
        orderRepository.save(order);
        if (request.getNote() == null && !request.getNote().isEmpty()) {
            order.setNote(request.getNote());
        }
        
        List<OrderDetail> orderDetails = orderDetailService.createOrderDetail(cart, order);
        order.setOrderDetails(orderDetails);
        order.setDeliveryDistance(request.getDeliveryDistance());
        order.setDeliveryFee(
                caculateDeliveryFee(request.getDeliveryDistance()));
        order.setOrderedAt(LocalDateTime.now());
        order.setStatus(OrderStatus.PENDING);
        Order savedOrder = orderRepository.save(order);
        return orderMapper.toResponse(savedOrder);
    }

    private Boolean validateCart(Customer customer, Cart cart) {
        return customer.getCart().getId() == cart.getId();
    }

    private BigDecimal caculateDeliveryFee(BigDecimal distance) {
        DeliveryPricing deliveryPricing = deliveryPricingRepository.findByIsActive(true)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giá giao hàng"));
        BigDecimal deliveryFee = BigDecimal.ZERO;
        deliveryFee = deliveryPricing.getBaseFee()
                .add(distance.subtract(deliveryPricing.getBaseDistance())
                .multiply(deliveryPricing.getPricePerKm()));  
        return deliveryFee;
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(Long customerId, Long orderId) {
        Customer customer = customerService.getCustomerById(customerId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException("Đơn hàng không tồn tại"));

        if (!validateOrder(customer.getId(), order)) {
            throw new ForbiddenExcepition("Khách hàng không có đơn hàng này");
        }

        if (!checkStatusOrder(order)) {
            throw new OrderCancellationException(
                    String.format("Không thể hủy đơn hàng trong trạng thái: %s", String.valueOf(order.getStatus())));
        }

        order.setStatus(OrderStatus.CANCELLED);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private Boolean validateOrder(Long customerId, Order order) {
        return order.getCustomer().getId() == customerId;
    }

    private Boolean checkStatusOrder(Order order) {
        List<OrderStatus> cancelableStatus = List.of(OrderStatus.PENDING, OrderStatus.CONFIRMED);
        return cancelableStatus.contains(order.getStatus());
    }

}
