package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@AllArgsConstructor
public class CartResponse {
    private Long id;
    private Long restaurantId;
    private String restaurantName;
    private BigDecimal restaurantLatitude;
    private BigDecimal restaurantLongitude;
    private List<CartItemResponse> cartItems;
    private BigDecimal totalPrice;
}
