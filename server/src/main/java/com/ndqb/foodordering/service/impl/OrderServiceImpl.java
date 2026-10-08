package com.ndqb.foodordering.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import com.ndqb.foodordering.dto.response.RouteResult;
import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.enums.PaymentStatus;
import com.ndqb.foodordering.enums.TransactionType;
import com.ndqb.foodordering.exception.*;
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
    private final MapboxService mapboxService;
    private final RestaurantService restaurantService;
    private final OrderItemStrategyRegistry orderItemStrategyRegistry;

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrders(Map<String, String> params, Pageable pageable) {
        Specification<Order> spec = OrderSpecification.getOrders(params);
        return orderRepository.findAll(spec, pageable)
                .map(order -> getOrderResponse(order.getId(), order));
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
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setDeliveryLatitude(request.getDeliveryLatitude());
        order.setDeliveryLongitude(request.getDeliveryLongitude());

        if (request.getNote() != null && !request.getNote().trim().isEmpty()) {
            order.setNote(request.getNote());
        }

        List<OrderDetail> orderDetails = orderDetailService.createOrderDetail(cart, order);
        order.setOrderDetails(orderDetails);
        order.setDeliveryDistance(request.getDeliveryDistance() != null ? request.getDeliveryDistance() : BigDecimal.ONE);
        order.setDeliveryFee(calculateDeliveryFee(request.getDeliveryDistance()));
        order.setOrderedAt(LocalDateTime.now());

        PaymentMethod paymentMethod = PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase());

        if (paymentMethod.equals(PaymentMethod.COD)) {
            order.setStatus(OrderStatus.CONFIRMED);

        } else {
            order.setStatus(OrderStatus.PENDING);
        }

        this.validateDeliveryDistance(request, cart);

        order = orderRepository.saveAndFlush(order);

        if (paymentMethod.equals(PaymentMethod.COD)) {
            assignShipperAndNotifyForMerchat(order);
        }

        BigDecimal orderFee = this.calculateOrderFee(orderDetails);
        order.setDiscountAmount(BigDecimal.ZERO);

        if (request.getVoucherId() != null) {
            Voucher voucher = voucherService.getVoucherById(request.getVoucherId());
            orderFee = voucherService.applyVoucher(order, voucher, orderFee);
        }

        order.setOrderFee(orderFee);

        OrderResponse orderResponse = orderMapper.toResponse(order);
        orderResponse.setOrderFee(orderFee);

        BigDecimal totalFee = orderFee.add(order.getDeliveryFee());

        Invoice invoice = invoiceService.createInvoice(order, totalFee, paymentMethod);
        orderResponse.setInvoiceId(invoice.getId());
        orderResponse.setPaymentMethod(paymentMethod);

        return orderResponse;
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
                    String.format("Không thể hủy đơn hàng trong trạng thái: %s",
                            String.valueOf(order.getStatus())));
        }

        Invoice invoice = invoiceService.getInvoiceByOrderId(order.getId());

        if (invoice.getPaymentStatus()==PaymentStatus.PAID) {
            refundOrderFee(customerId, invoice);
        }

        order.setStatus(OrderStatus.CANCELLED);

        return getOrderResponse(orderId, orderRepository.save(order));
    }

    private void assignShipperAndNotifyForMerchat(Order order) {
        this.triggerShipperAssignment(order);
        Long merchantId = getMerchantId(order);
        this.notifyNewOrderForMerchant(merchantId, order.getId());
    }

    private Long getMerchantId(Order order) {
        return getOrderRestaurant(order).getOwner().getId();
    }

    private void validateDeliveryDistance(OrderRequest request, Cart cart) {
        Restaurant restaurant = restaurantService.getRestaurantById(cart.getRestaurant().getId());

        RouteResult routeResult = mapboxService.
                directions(request.getDeliveryLongitude().doubleValue(), request.getDeliveryLatitude().doubleValue(),
                        restaurant.getLongitude().doubleValue(), restaurant.getLatitude().doubleValue());

        if (routeResult.distanceKm() > 5) {
            throw new DeliveryDistanceNotSupportedException("Khoảng cách giao hàng vượt quá 5km");
        }
    }

    private BigDecimal calculateOrderFee(List<OrderDetail> orderDetails) {
        return orderDetails.stream()
                .map(orderDetail -> getStrategy(orderDetail)
                        .getOrderDetailPrice(orderDetail)
                        .multiply(BigDecimal.valueOf(orderDetail.getQuantity())))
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

    private void refundOrderFee(Long customerId, Invoice invoice) {
        Wallet wallet = walletService.getWalletByUserId(customerId);
        walletTransactionService.createWalletTransaction(wallet.getId(), invoice.getAmount(),
                TransactionType.TRANSFER_IN);
        invoiceService.refundInvoice(invoice.getId());
    }

    private Boolean validateOrder(Long customerId, Order order) {
        return Objects.equals(order.getCustomer().getId(), customerId);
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
            this.assignShipperAndNotifyForMerchat(order);
        }

        if (status == OrderStatus.COMPLETED) {
            order.setDeliveredAt(LocalDateTime.now());
            updateIncomeMerchant(order);
            updateIncomeShipper(order);
            updateQuantitySold(order.getOrderDetails());
            Invoice invoice = invoiceService.getInvoiceByOrderId(orderId);
            if (invoice.getPaymentMethod().equals(PaymentMethod.COD)) {
                invoiceService.payInvoice(invoice.getId());
            }

        }

        Order savedOrder = orderRepository.save(order);
        OrderResponse response = getOrderResponse(orderId, savedOrder);
        try {
            messagingTemplate.convertAndSend("/topic/order/" + orderId,
                    (Object) Map.of("type", "ORDER_STATUS_UPDATED", "orderId", orderId, "order", response));
            if (savedOrder.getCustomer() != null) {
                messagingTemplate.convertAndSend(
                        "/topic/customer/" + savedOrder.getCustomer().getId(),
                        (Object) Map.of(
                                "type", "ORDER_STATUS_UPDATED",
                                "orderId", orderId,
                                "status", status.name(),
                                "order", response
                        )
                );
            }
            if (savedOrder.getShipper() != null) {
                messagingTemplate.convertAndSend("/topic/shipper/" + savedOrder.getShipper().getId(),
                        (Object) Map.of("type", "ORDER_STATUS_UPDATED", "orderId", orderId, "status", status.name()));
            }
        } catch (Exception ignored) {
        }
        return response;
    }

    private void updateIncomeShipper(Order order) {
        Long shipperId = order.getShipper().getId();
        BigDecimal income = order.getDeliveryFee();
        walletService.updateBalance(shipperId, income, TransactionType.TRANSFER_IN);
    }

    private void updateIncomeMerchant(Order order) {
        Long merchatId = this.getMerchantId(order);
        walletService.updateBalance(merchatId,
                invoiceService.getInvoiceByOrderId(order.getId()).getAmount(),
                TransactionType.TRANSFER_IN);
    }

    private OrderResponse getOrderResponse(Long orderId, Order savedOrder) {
        OrderResponse response = orderMapper.toResponse(savedOrder);
        invoiceRepository.findByOrderId(orderId).ifPresent(invoice -> {
            response.setInvoiceId(invoice.getId());
            response.setPaymentMethod(invoice.getPaymentMethod());
            if (response.getOrderFee() == null && invoice.getAmount() != null) {
                response.setOrderFee(invoice.getAmount().subtract(savedOrder.getDeliveryFee()));
            }
        });

        if (response.getOrderFee() == null && savedOrder.getOrderDetails() != null) {
            response.setOrderFee(calculateOrderFee(savedOrder.getOrderDetails()));
        }
        if (response.getOrderFee() != null) {
            response.setTotalAmount(response.getOrderFee().add(savedOrder.getDeliveryFee()));
            if (response.getDiscountAmount() != null) {
                response.setSubtotal(response.getOrderFee().add(response.getDiscountAmount()));
            }
        }

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException("Đơn hàng không tồn tại"));
        return getOrderResponse(id, order);
    }

    @Override
    public long countOrderByRestaurantId(Map<String, String> params) {
        Specification<Order> spec = OrderSpecification.getOrders(params);
        return orderRepository.count(spec);
    }

    private void triggerShipperAssignment(Order order) {
        if (order.getShipper() != null) {
            return;
        }

        Restaurant restaurant = getOrderRestaurant(order);
        double lat = restaurant.getLatitude().doubleValue();
        double lng = restaurant.getLongitude().doubleValue();

        List<Long> nearbyShipperIds = shipperService.findNearByAvailableShippers(lat, lng, 2.0);
        if (nearbyShipperIds.isEmpty()) {
            nearbyShipperIds = shipperService.findNearByAvailableShippers(lat, lng, 5.0);
        }

        orderAssignmentService.initiateShipperAssignment(order.getId(), nearbyShipperIds);
    }

    private void notifyNewOrderForMerchant(Long merchantId, Long orderId) {
         Map<String, Object> payload = new HashMap<>();
         payload.put("merchantId", merchantId);
         payload.put("orderId", orderId);
         payload.put("type", "NEW_ORDER");
         payload.put("message", "Bạn có một đơn hàng mới, chuẩn bị món ngay!");

         messagingTemplate.convertAndSend("/topic/merchant/" + merchantId, (Object) payload);
    }

    private void updateQuantitySold(List<OrderDetail> orderDetails) {
        for (OrderDetail orderDetail : orderDetails) {
            getStrategy(orderDetail).updateQuantitySold(orderDetail);
        }
    }

    private Restaurant getOrderRestaurant(Order order) {
        if (order.getOrderDetails() == null || order.getOrderDetails().isEmpty()) {
            throw new IllegalStateException("Đơn hàng không có sản phẩm");
        }

        OrderDetail firstDetail = order.getOrderDetails().getFirst();
        return getStrategy(firstDetail).getRestaurant(firstDetail);
    }

    private OrderItemStrategy getStrategy(OrderDetail orderDetail) {
        ItemType itemType = orderDetail.getItemType();
        if (itemType == null && orderDetail.getDish() != null) {
            itemType = ItemType.DISH;
        }
        return orderItemStrategyRegistry.get(itemType);
    }



}
