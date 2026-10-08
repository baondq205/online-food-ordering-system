package com.ndqb.foodordering.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DishRequest {
    private String name;
    private String description;
    private BigDecimal price;
    private Long categoryId;
    private Boolean isAvailable;
}
