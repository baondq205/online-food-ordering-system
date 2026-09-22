package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.service.OrderItemStrategyRegistry;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;

@Mapper(componentModel = "spring", uses = {CartItemMapper.class})
public abstract class CartMapper {
    @Autowired
    protected OrderItemStrategyRegistry strategyRegistry;

    @Mapping(target = "totalPrice", expression = "java(calculateTotalPrice(cart))")
    @Mapping(source = "restaurant.id", target = "restaurantId")
    @Mapping(source = "restaurant.name", target = "restaurantName")
    @Mapping(source = "restaurant.latitude", target = "restaurantLatitude")
    @Mapping(source = "restaurant.longitude", target = "restaurantLongitude")
    public abstract CartResponse toResponse(Cart cart);

    protected BigDecimal calculateTotalPrice(Cart cart) {
        return cart.getCartItems().stream()
                .map(this::calculateItemTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateItemTotal(CartItem cartItem) {
        ItemType itemType = cartItem.getItemType() != null
                ? cartItem.getItemType()
                : ItemType.DISH;
        BigDecimal unitPrice = strategyRegistry.get(itemType).getCartItemPrice(cartItem);
        return unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
    }
}
