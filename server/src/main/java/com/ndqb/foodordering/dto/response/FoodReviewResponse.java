package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class FoodReviewResponse {
    private Long id;
    private String reviewerName;
    private Short rating;
    private String comment;
    private String imageUrl;
    private LocalDateTime createdAt;
}
