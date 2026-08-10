package com.ndqb.foodordering.dto.response;

import tools.jackson.databind.JsonNode;

public record RouteResult(
    Double distanceKm,
    Double durationMin,
    JsonNode geometry
) {

}
