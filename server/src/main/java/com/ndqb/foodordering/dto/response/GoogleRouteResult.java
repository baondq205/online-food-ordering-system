package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GoogleRouteResult {
    private Long distanceMeters;
    private Long durationSeconds;
    private String encodedPolyline;
}
