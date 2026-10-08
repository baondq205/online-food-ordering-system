package com.ndqb.foodordering.mapper;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.pojo.Restaurant;

@Mapper(componentModel = "spring", uses = {OrderDetailMapper.class, VoucherMapper.class})
public interface OrderMapper {
    @Mapping(source = "customer.id", target = "customerId")
    @Mapping(source = "customer.user.fullName", target = "customerName")
    @Mapping(source = "customer.user.phone", target = "customerPhone")
    @Mapping(source = "customer.user.avatar", target = "customerAvatar")
    @Mapping(source = "customer.user.address", target = "customerAddress")
    @Mapping(source = "shipper.id", target = "shipperId")
    @Mapping(source = "shipper.user.fullName", target = "shipperName")
    @Mapping(source = "shipper.user.phone", target = "shipperPhone")
    @Mapping(source = "shipper.user.avatar", target = "shipperAvatar")
    @Mapping(target = "subtotal", ignore = true)
    @Mapping(target = "totalAmount", ignore = true)
    @Mapping(target = "isRated", ignore = true)
    @Mapping(target = "shipperRating", ignore = true)
    @Mapping(target = "invoiceId", ignore = true)
    @Mapping(target = "paymentMethod", ignore = true)
    @Mapping(target = "restaurantId", ignore = true)
    @Mapping(target = "restaurantName", ignore = true)
    @Mapping(target = "restaurantAddress", ignore = true)
    @Mapping(target = "restaurantLatitude", ignore = true)
    @Mapping(target = "restaurantLongitude", ignore = true)
    @Mapping(target = "shipperLatitude", ignore = true)
    @Mapping(target = "shipperLongitude", ignore = true)
    @Mapping(target = "shipperLocationUpdatedAt", ignore = true)
    OrderResponse toResponse(Order order);

    @AfterMapping
    default void mapTotals(Order order, @MappingTarget OrderResponse response) {
        if (order.getOrderFee() != null) {
            if (order.getDiscountAmount() != null) {
                response.setSubtotal(order.getOrderFee().add(order.getDiscountAmount()));
            }
            response.setTotalAmount(order.getOrderFee().add(order.getDeliveryFee()));
        }
    }

    @AfterMapping
    default void mapRestaurant(Order order, @MappingTarget OrderResponse response) {
        if (order.getOrderDetails() == null) {
            return;
        }

        for (OrderDetail detail : order.getOrderDetails()) {
            if (detail == null) {
                continue;
            }

            Restaurant restaurant = null;
            if (detail.getDish() != null && detail.getDish().getCategory() != null) {
                restaurant = detail.getDish().getCategory().getRestaurant();
            } else if (detail.getCombo() != null) {
                restaurant = detail.getCombo().getRestaurant();
            }

            if (restaurant != null) {
                response.setRestaurantId(restaurant.getId());
                response.setRestaurantName(restaurant.getName());
                response.setRestaurantAddress(restaurant.getAddress());
                response.setRestaurantLatitude(restaurant.getLatitude());
                response.setRestaurantLongitude(restaurant.getLongitude());
                return;
            }
        }
    }
}
