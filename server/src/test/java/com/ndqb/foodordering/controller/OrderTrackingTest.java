package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.*;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.service.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderTrackingTest {
    private final OrderService orders = mock(OrderService.class);
    private final UserService users = mock(UserService.class);
    private final ShipperService shippers = mock(ShipperService.class);
    private final OrderController controller = new OrderController(orders, mock(CustomerService.class),
            mock(OrderAssignmentService.class), users, mock(ShipperRatingService.class), shippers);

    private OrderResponse setup(OrderStatus status) {
        OrderResponse order = new OrderResponse();
        order.setCustomerId(10L);
        order.setShipperId(20L);
        order.setStatus(status);
        when(orders.getOrderById(1L)).thenReturn(order);
        UserResponse user = new UserResponse();
        user.setId(10L);
        when(users.getUserByUsername("customer")).thenReturn(user);
        return order;
    }

    @Test void includesLocationForOrderOwner() {
        OrderResponse order = setup(OrderStatus.DELIVERING);
        when(shippers.getLocation(20L)).thenReturn(new ShipperLocationResponse(10.75, 106.65, 123L));
        controller.getTracking(1L, () -> "customer");
        assertThat(order.getShipperLatitude()).isEqualTo(10.75);
        assertThat(order.getShipperLongitude()).isEqualTo(106.65);
    }

    @Test void allowsAssignedShipperToViewTracking() {
        OrderResponse order = setup(OrderStatus.DELIVERING);
        UserResponse shipper = new UserResponse();
        shipper.setId(20L);
        when(users.getUserByUsername("shipper")).thenReturn(shipper);
        when(shippers.getLocation(20L)).thenReturn(new ShipperLocationResponse(10.114214, 106.698590, 123L));

        controller.getTracking(1L, () -> "shipper");

        assertThat(order.getShipperLatitude()).isEqualTo(10.114214);
        assertThat(order.getShipperLongitude()).isEqualTo(106.698590);
    }

    @Test void deniesAnotherCustomerBeforeReadingGps() {
        setup(OrderStatus.CONFIRMED).setCustomerId(99L);
        assertThatThrownBy(() -> controller.getTracking(1L, () -> "customer"))
                .isInstanceOf(ForbiddenExcepition.class);
        verifyNoInteractions(shippers);
    }

    @Test void doesNotTrackDriverAfterCompletionOrCancellation() {
        for (OrderStatus status : new OrderStatus[]{OrderStatus.COMPLETED, OrderStatus.CANCELLED}) {
            OrderResponse order = setup(status);
            controller.getTracking(1L, () -> "customer");
            assertThat(order.getShipperLatitude()).isNull();
        }
        verifyNoInteractions(shippers);
    }

    @Test void missingGpsStillReturnsOrder() {
        OrderResponse order = setup(OrderStatus.CONFIRMED);
        controller.getTracking(1L, () -> "customer");
        assertThat(order.getShipperLatitude()).isNull();
    }
}
