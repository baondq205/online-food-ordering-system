package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryRouteResponse {
    private Long restaurantId;
    private String restaurantName;

    private Coordinate restaurantLocation;
    private Coordinate customerLocation;

    private Long distanceMeters;
    private Long durationSeconds;

    private String encodedPolyline;
}
