package com.ndqb.foodordering.dto.response;

import java.math.BigDecimal;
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
    private DishResponse dish;
    private Integer quantity;
    private FoodReviewResponse foodReview;

    public BigDecimal getPrice() {
        BigDecimal price = dish.getPrice().multiply(BigDecimal.valueOf(quantity));
        return price;
    }
}
