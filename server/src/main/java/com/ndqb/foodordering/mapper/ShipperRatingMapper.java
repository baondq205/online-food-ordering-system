package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.ShipperRatingResponse;
import com.ndqb.foodordering.pojo.ShipperRating;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ShipperRatingMapper {
    @Mapping(source = "order.id", target = "orderId")
    @Mapping(source = "order.shipper.id", target = "shipperId")
    @Mapping(source = "order.shipper.user.fullName", target = "shipperName")
    @Mapping(source = "order.customer.id", target = "customerId")
    @Mapping(source = "order.customer.user.fullName", target = "customerName")
    @Mapping(source = "order.customer.user.avatar", target = "customerAvatar")
    ShipperRatingResponse toResponse(ShipperRating rating);
}
