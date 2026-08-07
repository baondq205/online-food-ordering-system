package com.ndqb.foodordering.mapper;

import org.mapstruct.Mapper;

import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.pojo.Order;

@Mapper(componentModel = "spring")
public interface OrderMapper {
    OrderResponse toResponse(Order order);
}
