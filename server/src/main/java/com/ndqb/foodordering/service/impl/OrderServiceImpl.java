package com.ndqb.foodordering.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.enums.PaymentStatus;
import com.ndqb.foodordering.pojo.*;
import com.ndqb.foodordering.repository.specification.OrderSpecification;
import com.ndqb.foodordering.service.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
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
import com.ndqb.foodordering.repository.DeliveryPricingRepository;
import com.ndqb.foodordering.repository.OrderRepository;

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
    private final ShipperService shipperService;
    private final OrderAssignmentService orderAssignmentService;
    private final VoucherService voucherService;
    private final InvoiceService invoiceService;

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrders(Map<String, String> params, Pageable pageable) {
        Specification<Order> spec = OrderSpecification.getOrders(params);
        return orderRepository.findAll(spec, pageable).map(orderMapper::toResponse);
    }

    @Override
    @Transactional
    public OrderResponse createOrder(Long customerId, OrderRequest request) {
        Customer customer = customerService.getCustomerById(customerId);
        Cart cart = cartService.getCartById(request.getCartId());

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
        order.setDeliveryFee(calculateDeliveryFee(request.getDeliveryDistance()));
        order.setOrderedAt(LocalDateTime.now());

        if (PaymentMethod.valueOf(request.getPaymentMethod()).equals(PaymentMethod.COD)){
            order.setStatus(OrderStatus.CONFIRMED);
        } else {
            order.setStatus(OrderStatus.PENDING);
        }

        order = orderRepository.saveAndFlush(order);

        BigDecimal orderFee = this.calculateOrderFee(orderDetails);

        if (request.getVoucherId() != null) {
            Voucher voucher = voucherService.getVoucherById(request.getVoucherId());
            orderFee = voucherService.applyVoucher(order, voucher, orderFee);
        }

        OrderResponse orderResponse = orderMapper.toResponse(order);
        orderResponse.setOrderFee(orderFee);

        BigDecimal totalFee = orderFee.add(order.getDeliveryFee());

        invoiceService.createInvoice(order, totalFee, PaymentMethod.valueOf(request.getPaymentMethod()));

        return orderResponse;
    }

    private BigDecimal calculateOrderFee(List<OrderDetail> orderDetails) {
        return orderDetails.stream()
                .map(item ->
                        item.getDish().getPrice().
                                multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateDeliveryFee(BigDecimal distance) {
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

    @Override
    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException("Đơn hàng không tồn tại"));
        order.setStatus(status);

        if (status == OrderStatus.CONFIRMED && order.getShipper() == null) {
            Restaurant restaurant = order.getOrderDetails().get(0)
                    .getDish().getCategory().getRestaurant();

            if (restaurant.getLatitude() != null && restaurant.getLongitude() != null) {
                double lat = restaurant.getLatitude().doubleValue();
                double lng = restaurant.getLongitude().doubleValue();

                List<Long> nearbyShipperIds = shipperService.findNearByAvailableShippers(lat, lng, 2.0);

                // Gửi yêu cầu đến shipper đầu tiên qua WebSocket, các shipper còn lại vào queue Redis
                orderAssignmentService.initiateShipperAssignment(order.getId(), nearbyShipperIds);
            } else {
                // Nhà hàng chưa có tọa độ, thông báo không tìm được shipper
                orderAssignmentService.initiateShipperAssignment(order.getId(), List.of());
            }
        }

        if (status == OrderStatus.COMPLETED) {
            order.setDeliveredAt(LocalDateTime.now());
        }
        return orderMapper.toResponse(orderRepository.save(order));
    }
}
