package com.ndqb.foodordering.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class FoodReviewRequest {
    private Long id;
    private Long orderDetailId;
    private Short rating;
    private String comment;
}
