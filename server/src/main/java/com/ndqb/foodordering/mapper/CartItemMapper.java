package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.CartItemResponse;
import com.ndqb.foodordering.pojo.CartItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CartItemMapper {
    CartItemResponse toResponse(CartItem cartItem);
}
