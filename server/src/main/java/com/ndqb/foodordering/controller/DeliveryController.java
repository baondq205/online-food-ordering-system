package com.ndqb.foodordering.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ndqb.foodordering.dto.request.DeliveryRouteRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.DeliveryRouteResponse;
import com.ndqb.foodordering.service.DeliveryService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
@CrossOrigin
public class DeliveryController {
    private final DeliveryService deliveryService;

    @PostMapping("/routes")
    public ApiResponse<DeliveryRouteResponse> caculateRoute(@Valid @RequestBody DeliveryRouteRequest request) {
        DeliveryRouteResponse response = deliveryService.caculateDeliveryRoute(request);
        return ApiResponse.success(response);
    }
}
