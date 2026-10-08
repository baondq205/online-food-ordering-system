package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.pojo.Combo;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.pojo.Restaurant;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class OrderMapperTest {

    @Test
    void mapsRestaurantFromComboOrderDetail() {
        Restaurant restaurant = new Restaurant();
        restaurant.setId(7L);
        restaurant.setName("Quán combo");
        restaurant.setAddress("123 Đường Test");
        restaurant.setLatitude(new BigDecimal("10.762622"));
        restaurant.setLongitude(new BigDecimal("106.660172"));

        Combo combo = new Combo();
        combo.setRestaurant(restaurant);

        OrderDetail detail = new OrderDetail();
        detail.setCombo(combo);

        Order order = new Order();
        order.setOrderDetails(List.of(detail));

        OrderResponse response = new OrderResponse();
        orderMapper().mapRestaurant(order, response);

        assertThat(response.getRestaurantId()).isEqualTo(7L);
        assertThat(response.getRestaurantName()).isEqualTo("Quán combo");
        assertThat(response.getRestaurantAddress()).isEqualTo("123 Đường Test");
        assertThat(response.getRestaurantLatitude()).isEqualByComparingTo("10.762622");
        assertThat(response.getRestaurantLongitude()).isEqualByComparingTo("106.660172");
    }

    private OrderMapper orderMapper() {
        return order -> new OrderResponse();
    }
}
