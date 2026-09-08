package com.ndqb.foodordering.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.enums.PaymentStatus;
import com.ndqb.foodordering.enums.TransactionType;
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
import com.ndqb.foodordering.repository.InvoiceRepository;
import com.ndqb.foodordering.repository.OrderRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final DeliveryPricingRepository deliveryPricingRepository;
    private final InvoiceRepository invoiceRepository;

    private final OrderDetailService orderDetailService;
    private final CustomerService customerService;
    private final CartService cartService;

    private final OrderMapper orderMapper;
    private final ShipperService shipperService;
    private final OrderAssignmentService orderAssignmentService;
    private final VoucherService voucherService;
    private final InvoiceService invoiceService;
    private final SimpMessagingTemplate messagingTemplate;
    private final WalletService walletService;
    private final WalletTransactionService walletTransactionService;

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrders(Map<String, String> params, Pageable pageable) {
        Specification<Order> spec = OrderSpecification.getOrders(params);
        return orderRepository.findAll(spec, pageable).map(order -> {
            OrderResponse resp = orderMapper.toResponse(order);
            if (order.getOrderDetails() != null) {
                resp.setOrderFee(calculateOrderFee(order.getOrderDetails()));
            }
            invoiceRepository.findByOrderId(order.getId()).ifPresent(invoice -> {
                resp.setInvoiceId(invoice.getId());
                resp.setPaymentMethod(invoice.getPaymentMethod());
            });
            return resp;
        });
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

        if (request.getNote() != null && !request.getNote().trim().isEmpty()) {
            order.setNote(request.getNote());
        }

        List<OrderDetail> orderDetails = orderDetailService.createOrderDetail(cart, order);
        order.setOrderDetails(orderDetails);
        order.setDeliveryDistance(request.getDeliveryDistance() != null ? request.getDeliveryDistance() : BigDecimal.ONE);
        order.setDeliveryFee(calculateDeliveryFee(request.getDeliveryDistance()));
        order.setOrderedAt(LocalDateTime.now());


        PaymentMethod paymentMethod = PaymentMethod.COD;
        if (request.getPaymentMethod() != null && !request.getPaymentMethod().isBlank()) {
            try {
                paymentMethod = PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase());
            } catch (IllegalArgumentException e) {
                paymentMethod = PaymentMethod.COD;
            }
        }

        if (paymentMethod.equals(PaymentMethod.COD)) {
            order.setStatus(OrderStatus.CONFIRMED);
        } else {
            order.setStatus(OrderStatus.PENDING);
        }

        order = orderRepository.saveAndFlush(order);

        if (paymentMethod.equals(PaymentMethod.COD)) {
            triggerShipperAssignment(order);
        }

        BigDecimal orderFee = this.calculateOrderFee(orderDetails);

        if (request.getVoucherId() != null) {
            Voucher voucher = voucherService.getVoucherById(request.getVoucherId());
            orderFee = voucherService.applyVoucher(order, voucher, orderFee);
        }

        OrderResponse orderResponse = orderMapper.toResponse(order);
        orderResponse.setOrderFee(orderFee);

        BigDecimal totalFee = orderFee.add(order.getDeliveryFee());

        Invoice invoice = invoiceService.createInvoice(order, totalFee, paymentMethod);
        orderResponse.setInvoiceId(invoice.getId());
        orderResponse.setPaymentMethod(paymentMethod);

        return orderResponse;
    }

    private BigDecimal calculateOrderFee(List<OrderDetail> orderDetails) {
        return orderDetails.stream()
                .map(item -> item.getDish().getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateDeliveryFee(BigDecimal distance) {
        DeliveryPricing deliveryPricing = deliveryPricingRepository.findByIsActive(true)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giá giao hàng"));
        if (distance == null || distance.compareTo(deliveryPricing.getBaseDistance()) <= 0) {
            return deliveryPricing.getBaseFee();
        }
        return deliveryPricing.getBaseFee()
                .add(distance.subtract(deliveryPricing.getBaseDistance())
                        .multiply(deliveryPricing.getPricePerKm()));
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

        Invoice invoice = invoiceService.getInvoiceByOrderId(order.getId());

        if (invoice.getPaymentStatus()==PaymentStatus.PAID) {
            refundOrderFee(customerId, invoice);
        }

        order.setStatus(OrderStatus.CANCELLED);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private void refundOrderFee(Long customerId, Invoice invoice) {
        Wallet wallet = walletService.getWalletByUserId(customerId);
        walletTransactionService.createWalletTransaction(wallet.getId(), invoice.getAmount(),
                TransactionType.TRANSFER_IN);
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

        if ((status == OrderStatus.CONFIRMED || status == OrderStatus.PREPARING) && order.getShipper() == null) {
            triggerShipperAssignment(order);
        }

        if (status == OrderStatus.COMPLETED) {
            order.setDeliveredAt(LocalDateTime.now());
        }
        Order savedOrder = orderRepository.save(order);
        OrderResponse response = getOrderResponse(orderId, savedOrder);
        try {
            messagingTemplate.convertAndSend("/topic/order/" + orderId,
                    (Object) Map.of("type", "ORDER_STATUS_UPDATED", "orderId", orderId, "order", response));
            if (savedOrder.getShipper() != null) {
                messagingTemplate.convertAndSend("/topic/shipper/" + savedOrder.getShipper().getId(),
                        (Object) Map.of("type", "ORDER_STATUS_UPDATED", "orderId", orderId, "status", status.name()));
            }
        } catch (Exception ignored) {
        }
        return response;
    }

    private OrderResponse getOrderResponse(Long orderId, Order savedOrder) {
        OrderResponse response = orderMapper.toResponse(savedOrder);
        if (savedOrder.getOrderDetails() != null) {
            response.setOrderFee(calculateOrderFee(savedOrder.getOrderDetails()));
        }
        invoiceRepository.findByOrderId(orderId).ifPresent(invoice -> {
            response.setInvoiceId(invoice.getId());
            response.setPaymentMethod(invoice.getPaymentMethod());
        });
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException("Đơn hàng không tồn tại"));
        return getOrderResponse(id, order);
    }

    private void triggerShipperAssignment(Order order) {
        if (order.getShipper() != null) {
            return;
        }
        if (order.getOrderDetails() != null && !order.getOrderDetails().isEmpty()) {
            OrderDetail firstDetail = order.getOrderDetails().get(0);
            if (firstDetail.getDish() != null && firstDetail.getDish().getCategory() != null) {
                Restaurant restaurant = firstDetail.getDish().getCategory().getRestaurant();
                if (restaurant != null && restaurant.getLatitude() != null && restaurant.getLongitude() != null) {
                    double lat = restaurant.getLatitude().doubleValue();
                    double lng = restaurant.getLongitude().doubleValue();

                    List<Long> nearbyShipperIds = shipperService.findNearByAvailableShippers(lat, lng, 2.0);
                    if (nearbyShipperIds.isEmpty()) {
                        nearbyShipperIds = shipperService.findNearByAvailableShippers(lat, lng, 5.0);
                    }
                    if (nearbyShipperIds.isEmpty()) {
                        nearbyShipperIds = shipperService.findNearByAvailableShippers(lat, lng, 15.0);
                    }
                    orderAssignmentService.initiateShipperAssignment(order.getId(), nearbyShipperIds);
                    return;
                }
            }
        }
        orderAssignmentService.initiateShipperAssignment(order.getId(), List.of());
    }
}
