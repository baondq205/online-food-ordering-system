package com.ndqb.foodordering.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ndqb.foodordering.dto.response.AddressDetail;
import com.ndqb.foodordering.dto.response.AddressSuggestion;
import com.ndqb.foodordering.dto.response.RouteResult;
import com.ndqb.foodordering.service.MapboxService;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/mapbox")
public class MapboxController {
        private final MapboxService mapboxService;

        public MapboxController(MapboxService mapboxService) {
                this.mapboxService = mapboxService;
        }

        @GetMapping("/suggest")
        public List<AddressSuggestion> suggest(
                        @RequestParam @NotBlank @Size(min = 3, max = 256) String query,

                        @RequestParam @NotBlank String sessionToken,

                        @RequestParam(required = false) @DecimalMin("-180") @DecimalMax("180") Double longitude,

                        @RequestParam(required = false) @DecimalMin("-90") @DecimalMax("90") Double latitude) {
                return mapboxService.suggest(
                                query,
                                sessionToken,
                                longitude,
                                latitude);
        }

        @GetMapping("/retrieve/{mapboxId}")
        public AddressDetail retrieve(@PathVariable String mapboxId,
                        @RequestParam @NotBlank String sessionToken) {
                return mapboxService.retrieve(
                                mapboxId,
                                sessionToken);
        }

        @GetMapping("/directions")
        public RouteResult directions(
                        @RequestParam @DecimalMin("-180") @DecimalMax("180") double startLongitude,

                        @RequestParam @DecimalMin("-90") @DecimalMax("90") double startLatitude,

                        @RequestParam @DecimalMin("-180") @DecimalMax("180") double endLongitude,

                        @RequestParam @DecimalMin("-90") @DecimalMax("90") double endLatitude) {
                return mapboxService.directions(
                                startLongitude,
                                startLatitude,
                                endLongitude,
                                endLatitude);
        }
}
