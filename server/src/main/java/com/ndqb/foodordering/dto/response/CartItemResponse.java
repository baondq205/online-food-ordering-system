package com.ndqb.foodordering.dto.response;

import com.ndqb.foodordering.enums.ItemType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {
    private Long id;
    private ItemType itemType;
    private DishResponse dish;
    private ComboResponse combo;
    private int quantity;
    private BigDecimal unitPrice;
}
