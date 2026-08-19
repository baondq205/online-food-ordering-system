package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.CartItemResponse;
import com.ndqb.foodordering.pojo.CartItem;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring", uses = {DishMapper.class})
public interface CartItemMapper {
    CartItemResponse toResponse(CartItem cartItem);
}
