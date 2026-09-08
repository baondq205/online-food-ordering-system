package com.ndqb.foodordering.mapper;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.pojo.Restaurant;

@Mapper(componentModel = "spring", uses = OrderDetailMapper.class)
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
    OrderResponse toResponse(Order order);

    @AfterMapping
    default void mapRestaurant(Order order, @MappingTarget OrderResponse response) {
        if (order.getOrderDetails() != null && !order.getOrderDetails().isEmpty()) {
            OrderDetail firstDetail = order.getOrderDetails().get(0);
            if (firstDetail.getDish() != null && firstDetail.getDish().getCategory() != null) {
                Restaurant res = firstDetail.getDish().getCategory().getRestaurant();
                if (res != null) {
                    response.setRestaurantId(res.getId());
                    response.setRestaurantName(res.getName());
                    response.setRestaurantAddress(res.getAddress());
                    response.setRestaurantLatitude(res.getLatitude());
                    response.setRestaurantLongitude(res.getLongitude());
                }
            }
        }
    }
}
