package com.ndqb.foodordering.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.ndqb.foodordering.dto.response.AddressDetail;
import com.ndqb.foodordering.dto.response.AddressSuggestion;
import com.ndqb.foodordering.dto.response.RouteResult;

import tools.jackson.databind.JsonNode;

@Service
public class MapboxService {
    private final RestClient restClient;
    private final String accessToken;

    public MapboxService(
            RestClient mapboxRestClient,
            @Value("${mapbox.access-token}") String accessToken
    ) {
        this.restClient = mapboxRestClient;
        this.accessToken = accessToken;
    }

    public List<AddressSuggestion> suggest(
            String query,
            String sessionToken,
            Double longitude,
            Double latitude
    ) {
        JsonNode response = restClient.get()
                .uri(uriBuilder -> {
                    var builder = uriBuilder
                            .path("/search/searchbox/v1/suggest")
                            .queryParam("q", query)
                            .queryParam("session_token", sessionToken)
                            .queryParam("country", "VN")
                            .queryParam("limit", 5)
                            .queryParam("access_token", accessToken);

                    if (longitude != null && latitude != null) {
                        builder.queryParam(
                                "proximity",
                                longitude + "," + latitude
                        );
                    }

                    return builder.build();
                })
                .retrieve()
                .body(JsonNode.class);

        List<AddressSuggestion> results = new ArrayList<>();

        if (response == null) {
            return results;
        }

        for (JsonNode item : response.path("suggestions")) {
            results.add(new AddressSuggestion(
                    item.path("mapbox_id").asString(),
                    item.path("name").asString(),
                    getAddress(
                            item.path("full_address").asString(),
                            item.path("place_formatted").asString(),
                            item.path("name").asString()
                    )
            ));
        }

        return results;
    }

    public AddressDetail retrieve(
            String mapboxId,
            String sessionToken
    ) {
        JsonNode response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/search/searchbox/v1/retrieve/{mapboxId}")
                        .queryParam("session_token", sessionToken)
                        .queryParam("access_token", accessToken)
                        .build(mapboxId))
                .retrieve()
                .body(JsonNode.class);

        JsonNode feature = response.path("features").path(0);

        if (feature.isMissingNode()) {
            throw new IllegalArgumentException(
                    "Không tìm thấy địa chỉ"
            );
        }

        JsonNode properties = feature.path("properties");
        JsonNode coordinates = feature
                .path("geometry")
                .path("coordinates");

        return new AddressDetail(
                properties.path("mapbox_id").asString(),
                properties.path("name").asString(),
                getAddress(
                        properties.path("full_address").asString(),
                        properties.path("place_formatted").asString(),
                        properties.path("name").asString()
                ),
                coordinates.path(0).asDouble(),
                coordinates.path(1).asDouble()
        );
    }

    public RouteResult directions(
            double startLongitude,
            double startLatitude,
            double endLongitude,
            double endLatitude
    ) {
        String coordinates = "%s,%s;%s,%s".formatted(
                startLongitude,
                startLatitude,
                endLongitude,
                endLatitude
        );

        JsonNode response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path(
                            "/directions/v5/mapbox/" +
                            "driving-traffic/{coordinates}"
                        )
                        .queryParam("geometries", "geojson")
                        .queryParam("overview", "full")
                        .queryParam("steps", true)
                        .queryParam("language", "vi")
                        .queryParam("access_token", accessToken)
                        .build(coordinates))
                .retrieve()
                .body(JsonNode.class);

        JsonNode route = response.path("routes").path(0);

        if (route.isMissingNode()) {
            throw new IllegalArgumentException(
                    "Không tìm thấy tuyến đường"
            );
        }

        return new RouteResult(
                route.path("distance").asDouble() / 1000,
                route.path("duration").asDouble() / 60,
                route.path("geometry")
        );
    }

    private String getAddress(
            String fullAddress,
            String placeFormatted,
            String name
    ) {
        if (!fullAddress.isBlank()) {
            return fullAddress;
        }

        if (!placeFormatted.isBlank()) {
            return name + ", " + placeFormatted;
        }

        return name;
    }
}
