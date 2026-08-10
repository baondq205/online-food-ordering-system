package com.ndqb.foodordering.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.pojo.Order;

@Mapper(componentModel = "spring", uses = OrderDetailMapper.class)
public interface OrderMapper {
    @Mapping(source = "customer.user.fullName", target = "customerName")
    @Mapping(source = "shipper.user.fullName", target = "shipperName")
    OrderResponse toResponse(Order order);
}
