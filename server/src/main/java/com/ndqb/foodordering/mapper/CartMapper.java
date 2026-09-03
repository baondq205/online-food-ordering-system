package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.pojo.Cart;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.math.BigDecimal;

@Mapper(componentModel = "spring", uses = {CartItemMapper.class})
public interface CartMapper {
    @Mapping(
            target = "totalPrice",
            expression = "java(calculateTotalPrice(cart))"
    )
    @Mapping(source = "restaurant.id", target = "restaurantId")
    @Mapping(source = "restaurant.name", target = "restaurantName")
    @Mapping(source = "restaurant.latitude", target = "restaurantLatitude")
    @Mapping(source = "restaurant.longitude", target = "restaurantLongitude")
    CartResponse toResponse(Cart cart);

    default BigDecimal calculateTotalPrice(Cart cart) {
        return cart.getCartItems().stream()
                .map(item -> item.getDish().getPrice()
                        .multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
