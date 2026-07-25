package com.ndqb.foodordering.dto.request;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class MenuCategoryRequest {
    private String name;
    private Integer restaurantId;
}
