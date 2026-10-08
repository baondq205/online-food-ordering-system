package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.OrderRequest;
import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.dto.response.RouteResult;
import com.ndqb.foodordering.enums.DiscountType;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.enums.PaymentStatus;
import com.ndqb.foodordering.enums.TransactionType;
import com.ndqb.foodordering.enums.VoucherStatus;
import com.ndqb.foodordering.mapper.OrderDetailMapper;
import com.ndqb.foodordering.mapper.OrderMapper;
import com.ndqb.foodordering.mapper.VoucherMapper;
import com.ndqb.foodordering.pojo.*;
import com.ndqb.foodordering.repository.*;
import com.ndqb.foodordering.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class OrderVoucherTest {
    private final OrderRepository orders = mock(OrderRepository.class);
    private final InvoiceRepository invoices = mock(InvoiceRepository.class);
    private final DeliveryPricingRepository pricing = mock(DeliveryPricingRepository.class);
    private final CustomerService customers = mock(CustomerService.class);
    private final CartService carts = mock(CartService.class);
    private final OrderDetailService details = mock(OrderDetailService.class);
    private final InvoiceService invoiceService = mock(InvoiceService.class);
    private final MapboxService mapbox = mock(MapboxService.class);
    private final RestaurantService restaurants = mock(RestaurantService.class);
    private final VoucherRepository vouchers = mock(VoucherRepository.class);
    private final CustomerVoucherService customerVouchers = mock(CustomerVoucherService.class);
    private final WalletService wallets = mock(WalletService.class);
    private final WalletTransactionService walletTransactions = mock(WalletTransactionService.class);
    private OrderServiceImpl service;
    private Order order;
    private Voucher voucher;
    private Dish dish;

    @BeforeEach
    void setUp() {
        OrderMapper mapper = Mappers.getMapper(OrderMapper.class);
        ReflectionTestUtils.setField(mapper, "voucherMapper", Mappers.getMapper(VoucherMapper.class));
        ReflectionTestUtils.setField(mapper, "orderDetailMapper", mock(OrderDetailMapper.class));
        VoucherService voucherService = new VoucherServiceImpl(
                Mappers.getMapper(VoucherMapper.class), vouchers, mock(RestaurantRepository.class),
                mock(CustomerVoucherRepository.class), customerVouchers);
        OrderItemStrategyRegistry strategyRegistry = new OrderItemStrategyRegistry(
                List.of(new DishOrderItemStrategy(mock(DishService.class)))
        );
        service = new OrderServiceImpl(orders, pricing, invoices, details, customers, carts, mapper,
                null, null, voucherService, invoiceService, null, wallets, walletTransactions, mapbox, restaurants,
                strategyRegistry);

        Customer customer = new Customer();
        customer.setId(1L);
        dish = new Dish();
        dish.setPrice(new BigDecimal("100000"));
        OrderDetail detail = new OrderDetail();
        detail.setDish(dish);
        detail.setQuantity(1);
        order = new Order();
        order.setId(10L);
        order.setCustomer(customer);
        order.setDeliveryFee(new BigDecimal("15000"));
        order.setOrderDetails(List.of(detail));
        order.setStatus(OrderStatus.CONFIRMED);
        voucher = new Voucher();
        voucher.setId(5L);
        voucher.setCode("SAVE20");
        voucher.setTitle("Discount at checkout");
        voucher.setDiscountType(DiscountType.FIXED);
        voucher.setDiscountValue(new BigDecimal("20000"));
        voucher.setMinOrderAmount(BigDecimal.ZERO);
        voucher.setMaxDiscountAmount(new BigDecimal("30000"));
        voucher.setUsageLimit(100);
        voucher.setUsedCount(0);
        voucher.setEndDate(LocalDateTime.now().plusDays(1));
        voucher.setStatus(VoucherStatus.ACTIVE);
        when(orders.findById(10L)).thenReturn(Optional.of(order));
    }

    @Test
    void checkoutStoresVoucherAndActualDiscountAndReturnsInvoiceTotal() {
        prepareCheckout();
        OrderRequest request = request();
        request.setVoucherId(5L);

        OrderResponse response = service.createOrder(1L, request);

        assertVoucherTotals(response);
        assertThat(order.getVoucher()).isSameAs(voucher);
        assertThat(order.getDiscountAmount()).isEqualByComparingTo("20000");
        assertThat(order.getOrderFee()).isEqualByComparingTo("80000");
        verify(customerVouchers).updateVoucherHistory(order.getCustomer(), voucher, new BigDecimal("20000"));
        verify(invoiceService).createInvoice(order, new BigDecimal("95000"), PaymentMethod.VNPAY);
    }

    @Test
    void percentageVoucherStoresTheCappedDiscount() {
        prepareCheckout();
        voucher.setDiscountType(DiscountType.PERCENTAGE);
        voucher.setDiscountValue(new BigDecimal("50"));
        OrderRequest request = request();
        request.setVoucherId(5L);

        OrderResponse response = service.createOrder(1L, request);

        assertThat(response.getDiscountAmount()).isEqualByComparingTo("30000");
        assertThat(response.getSubtotal()).isEqualByComparingTo("100000");
        assertThat(response.getTotalAmount()).isEqualByComparingTo("85000");
    }

    @Test
    void checkoutWithoutVoucherReturnsZeroDiscount() {
        prepareCheckout();

        OrderResponse response = service.createOrder(1L, request());

        assertThat(response.getVoucher()).isNull();
        assertThat(response.getDiscountAmount()).isEqualByComparingTo("0");
        assertThat(response.getSubtotal()).isEqualByComparingTo("100000");
        assertThat(response.getOrderFee()).isEqualByComparingTo("100000");
        assertThat(response.getTotalAmount()).isEqualByComparingTo("115000");
        verifyNoInteractions(customerVouchers);
    }

    @Test
    void historyAndDetailsPreserveCheckoutAmountsAfterPriceAndVoucherChanges() {
        savedVoucherOrder();
        dish.setPrice(new BigDecimal("250000"));
        voucher.setDiscountValue(new BigDecimal("50000"));
        voucher.setStatus(VoucherStatus.INACTIVE);
        when(orders.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(order)));

        assertVoucherTotals(service.getOrderById(10L));
        assertVoucherTotals(service.getOrders(Map.of(), Pageable.unpaged()).getContent().getFirst());
        verifyNoInteractions(customerVouchers);
    }

    @Test
    void legacyOrderUsesInvoiceWithoutInventingVoucherHistory() {
        Invoice invoice = new Invoice();
        invoice.setId(20L);
        invoice.setAmount(new BigDecimal("95000"));
        invoice.setPaymentMethod(PaymentMethod.COD);
        when(invoices.findByOrderId(10L)).thenReturn(Optional.of(invoice));

        OrderResponse response = service.getOrderById(10L);

        assertThat(response.getVoucher()).isNull();
        assertThat(response.getDiscountAmount()).isNull();
        assertThat(response.getSubtotal()).isNull();
        assertThat(response.getOrderFee()).isEqualByComparingTo("80000");
        assertThat(response.getTotalAmount()).isEqualByComparingTo("95000");
        assertThat(response.getInvoiceId()).isEqualTo(20L);
    }

    @Test
    void cancellationKeepsVoucherAndAmounts() {
        savedVoucherOrder();
        Invoice invoice = new Invoice();
        invoice.setPaymentStatus(PaymentStatus.UNPAID);
        when(customers.getCustomerById(1L)).thenReturn(order.getCustomer());
        when(invoiceService.getInvoiceByOrderId(10L)).thenReturn(invoice);
        when(orders.save(order)).thenReturn(order);

        OrderResponse response = service.cancelOrder(1L, 10L);

        assertThat(response.getStatus()).isEqualTo(OrderStatus.CANCELLED);
        assertVoucherTotals(response);
    }

    @Test
    void paidCancellationRefundsWalletAndKeepsInvoiceHistory() {
        savedVoucherOrder();
        Invoice invoice = new Invoice();
        invoice.setId(51L);
        invoice.setAmount(new BigDecimal("95000"));
        invoice.setPaymentStatus(PaymentStatus.PAID);
        Wallet wallet = new Wallet();
        wallet.setId(7L);
        when(customers.getCustomerById(1L)).thenReturn(order.getCustomer());
        when(invoiceService.getInvoiceByOrderId(10L)).thenReturn(invoice);
        when(wallets.getWalletByUserId(1L)).thenReturn(wallet);
        when(orders.save(order)).thenReturn(order);

        OrderResponse response = service.cancelOrder(1L, 10L);

        assertThat(response.getStatus()).isEqualTo(OrderStatus.CANCELLED);
        verify(walletTransactions).createWalletTransaction(
                7L, new BigDecimal("95000"), TransactionType.TRANSFER_IN);
        verify(invoiceService).refundInvoice(51L);
    }

    private void savedVoucherOrder() {
        order.setVoucher(voucher);
        order.setOrderFee(new BigDecimal("80000"));
        order.setDiscountAmount(new BigDecimal("20000"));
    }

    private void assertVoucherTotals(OrderResponse response) {
        assertThat(response.getVoucher().getId()).isEqualTo(5L);
        assertThat(response.getVoucher().getCode()).isEqualTo("SAVE20");
        assertThat(response.getDiscountAmount()).isEqualByComparingTo("20000");
        assertThat(response.getSubtotal()).isEqualByComparingTo("100000");
        assertThat(response.getOrderFee()).isEqualByComparingTo("80000");
        assertThat(response.getTotalAmount()).isEqualByComparingTo("95000");
    }

    private OrderRequest request() {
        OrderRequest request = new OrderRequest();
        request.setCartId(2L);
        request.setPaymentMethod("VNPAY");
        request.setDeliveryLatitude(BigDecimal.ONE);
        request.setDeliveryLongitude(BigDecimal.ONE);
        return request;
    }

    private void prepareCheckout() {
        Restaurant restaurant = new Restaurant();
        restaurant.setId(3L);
        restaurant.setLatitude(BigDecimal.ONE);
        restaurant.setLongitude(BigDecimal.ONE);
        Cart cart = new Cart();
        cart.setRestaurant(restaurant);
        DeliveryPricing deliveryPricing = new DeliveryPricing();
        deliveryPricing.setBaseFee(new BigDecimal("15000"));
        when(customers.getCustomerById(1L)).thenReturn(order.getCustomer());
        when(carts.getCartById(2L)).thenReturn(cart);
        when(details.createOrderDetail(eq(cart), any(Order.class))).thenReturn(order.getOrderDetails());
        when(pricing.findByIsActive(true)).thenReturn(Optional.of(deliveryPricing));
        when(restaurants.getRestaurantById(3L)).thenReturn(restaurant);
        when(mapbox.directions(anyDouble(), anyDouble(), anyDouble(), anyDouble()))
                .thenReturn(new RouteResult(1.0, 5.0, null));
        when(orders.saveAndFlush(any(Order.class))).thenAnswer(invocation -> {
            order = invocation.getArgument(0);
            order.setId(10L);
            return order;
        });
        when(vouchers.findById(5L)).thenReturn(Optional.of(voucher));
        when(invoiceService.createInvoice(any(Order.class), any(BigDecimal.class), eq(PaymentMethod.VNPAY)))
                .thenAnswer(invocation -> {
                    Invoice invoice = new Invoice();
                    invoice.setId(20L);
                    invoice.setAmount(invocation.getArgument(1));
                    return invoice;
                });
    }
}
