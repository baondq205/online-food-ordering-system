package com.ndqb.foodordering.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.ndqb.foodordering.enums.ItemType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CartRequest {
    @NotNull
    private Long restaurantId;
    
    @NotNull(message = "Item id must not be null")
    @Positive(message = "Item id must be greater than 0")
    @JsonAlias("dishId")
    private Long itemId;

    @NotNull
    private ItemType itemType = ItemType.DISH;

    @NotNull(message = "Quantity must not be null")
    @Positive(message = "Quantity must be greater than 0")
    private Integer quantity;
}
