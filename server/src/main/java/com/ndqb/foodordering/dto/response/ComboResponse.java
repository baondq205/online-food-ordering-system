package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ComboResponse {
    private Long id;
    private String name;
    private BigDecimal price;
    private Long restaurantId;
    private String restaurantName;
    private String imageUrl;
    private Boolean isAvailable;
    private List<ComboItemResponse> items;
}
