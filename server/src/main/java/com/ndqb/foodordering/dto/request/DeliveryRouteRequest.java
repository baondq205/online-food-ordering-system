package com.ndqb.foodordering.dto.request;

import com.ndqb.foodordering.dto.response.Coordinate;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryRouteRequest {
    private Long restaurantId;
    private Coordinate customerLocation;
}
