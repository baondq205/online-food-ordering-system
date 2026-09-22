package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.CartItemResponse;
import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.service.OrderItemStrategyRegistry;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;

@Mapper(componentModel = "spring", uses = {DishMapper.class, ComboMapper.class})
public abstract class CartItemMapper {
    @Autowired
    protected OrderItemStrategyRegistry strategyRegistry;

    @Mapping(target = "itemType", expression = "java(resolveItemType(cartItem))")
    @Mapping(target = "unitPrice", expression = "java(resolveUnitPrice(cartItem))")
    public abstract CartItemResponse toResponse(CartItem cartItem);

    protected ItemType resolveItemType(CartItem cartItem) {
        return cartItem.getItemType() != null ? cartItem.getItemType() : ItemType.DISH;
    }

    protected BigDecimal resolveUnitPrice(CartItem cartItem) {
        return strategyRegistry.get(resolveItemType(cartItem)).getCartItemPrice(cartItem);
    }
}
