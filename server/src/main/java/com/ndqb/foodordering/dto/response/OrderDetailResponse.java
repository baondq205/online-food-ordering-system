package com.ndqb.foodordering.dto.response;

import java.math.BigDecimal;

import com.ndqb.foodordering.enums.ItemType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderDetailResponse {
    private Long id;
    private ItemType itemType;
    private DishResponse dish;
    private ComboResponse combo;
    private Integer quantity;
    private BigDecimal unitPrice;
    private FoodReviewResponse foodReview;

    public BigDecimal getPrice() {
        BigDecimal price = unitPrice;
        if (price == null && dish != null) {
            price = dish.getPrice();
        }
        if (price == null && combo != null) {
            price = combo.getPrice();
        }
        return price == null ? BigDecimal.ZERO : price.multiply(BigDecimal.valueOf(quantity));
    }
}
