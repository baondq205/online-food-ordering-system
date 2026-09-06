package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ShipperRatingSummaryResponse {
    private Long shipperId;
    private Double averageRating;
    private Long totalRatings;
    private List<ShipperRatingResponse> reviews;
}
