package com.ndqb.foodordering.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.pojo.Order;

@Mapper(componentModel = "spring", uses = OrderDetailMapper.class)
public interface OrderMapper {
    @Mapping(source = "customer.id", target = "customerId")
    @Mapping(source = "customer.user.fullName", target = "customerName")
    @Mapping(source = "customer.user.phone", target = "customerPhone")
    @Mapping(source = "customer.user.avatar", target = "customerAvatar")
    @Mapping(source = "shipper.id", target = "shipperId")
    @Mapping(source = "shipper.user.fullName", target = "shipperName")
    @Mapping(source = "shipper.user.phone", target = "shipperPhone")
    @Mapping(source = "shipper.user.avatar", target = "shipperAvatar")
    OrderResponse toResponse(Order order);
}
