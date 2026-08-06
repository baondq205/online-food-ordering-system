package com.ndqb.foodordering.service.impl;

import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.ndqb.foodordering.config.GoogleMapsProperties;
import com.ndqb.foodordering.dto.response.Coordinate;
import com.ndqb.foodordering.dto.response.GoogleRouteResult;
import com.ndqb.foodordering.service.GoogleRoutesService;

import tools.jackson.databind.JsonNode;

@Service
public class GoogleRoutesServiceImpl implements GoogleRoutesService {

    private static final String FIELD_MASK = 
                            "routes.distanceMeters," +
                            "routes.duration," +
                            "routes.polyline.encodedPolyline";

    private final RestClient restClient;
    private final GoogleMapsProperties googleRoutesProperties;

    public GoogleRoutesServiceImpl(RestClient.Builder restClientBuilder,
        GoogleMapsProperties googleRoutesProperties) {
        this.restClient = restClientBuilder
                        .baseUrl("https://routes.googleapis.com").build();
        this.googleRoutesProperties = googleRoutesProperties;
    }


    @Override
    public GoogleRouteResult caculateRoute(Coordinate origin, Coordinate destination) {
        validateCoordinate(origin, "Vị trí nhà hàng");
        validateCoordinate(destination, "Vị trí khách hàng");

        Map<String, Object> requestBody = Map.of(
            "origin", createWaypoint(origin),
            "destination", createWaypoint(destination),
            "travelMode", "DRIVE",
            "routingPreference", "TRAFFIC_AWARE",
            "polylineQuality", "OVERVIEW",
            "languageCode", "vi-VN",
            "units", "METRIC"
        );

        JsonNode response = restClient.post()
            .uri("/directions/v2:computeRoutes")
            .contentType(MediaType.APPLICATION_JSON)
            .header(
                "X-Goog-Api-Key",
                googleRoutesProperties.getServerApiKey()
            )
            .header(
                    "X-Goog-FieldMask",
                    FIELD_MASK
            )
            .body(requestBody)
            .retrieve()
            .body(JsonNode.class);

        JsonNode route = getFirstRoute(response);

        return new GoogleRouteResult(
            route.path("distanceMeters").asLong(),
            parseDuration(route.path("duration").asString())
            ,
            route.path("polyline")
                .path("encodedPolyline").asString()
        );

        
    }

    private Map<String, Object> createWaypoint(Coordinate coordinate) {
        return Map.of(
            "location", Map.of(
                "latLng", Map.of(
                    "latitude", coordinate.getLatitude(),
                    "longitude", coordinate.getLongitude()
                )
            )
        );
    }

    private JsonNode getFirstRoute(JsonNode response) {
        if (response == null 
            || !response.path("routes").isArray() 
            || response.path("routes").isEmpty()) {
                throw new IllegalArgumentException("Google không tìm thấy tuyến đường giao hàng");
        }   
        return response.path("routes").get(0);
    }

    private long parseDuration(String duration) {
        if (duration == null 
            || duration.isBlank()
            || !duration.endsWith("s")) {
                return 0;
        }
        
        String seconds = duration.substring(0, duration.length() - 1);
        return Math.round(Double.parseDouble(seconds));
    }


    private void validateCoordinate(Coordinate coordinate, String fieldName) {
        if (coordinate == null) {
            throw new IllegalArgumentException(fieldName + " không được để trống");
        }
        if (coordinate.getLatitude() == null || coordinate.getLongitude() == null) {
            throw new IllegalArgumentException(fieldName + " không hợp lệ");
        }
    }

}
