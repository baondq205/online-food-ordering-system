package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DishResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private BigDecimal rating;
    private Boolean isAvailable;
    private Long quantitySold;
    private Boolean isDiscount;
    private Long discountAmount;
    private MenuCategoryResponse category;
}
