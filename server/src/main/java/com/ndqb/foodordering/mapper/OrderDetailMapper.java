package com.ndqb.foodordering.mapper;

import org.mapstruct.Mapper;

import com.ndqb.foodordering.dto.response.OrderDetailResponse;
import com.ndqb.foodordering.pojo.OrderDetail;

@Mapper(componentModel = "spring", uses = {DishMapper.class, ComboMapper.class, FoodReviewMapper.class})
public interface OrderDetailMapper {
    OrderDetailResponse toResponse(OrderDetail orderDetail);
}
