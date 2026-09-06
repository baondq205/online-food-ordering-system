package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.ShipperRatingRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.ShipperRatingResponse;
import com.ndqb.foodordering.dto.response.ShipperRatingSummaryResponse;
import com.ndqb.foodordering.service.ShipperRatingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequiredArgsConstructor
@CrossOrigin
public class ShipperRatingController {

    private final ShipperRatingService shipperRatingService;

    @PostMapping("/api/orders/{orderId}/rating")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ShipperRatingResponse> rateShipper(
            @PathVariable Long orderId,
            @Valid @RequestBody ShipperRatingRequest request,
            Principal principal) {
        ShipperRatingResponse response = shipperRatingService.rateShipper(orderId, principal.getName(), request);
        return ApiResponse.created("Đánh giá tài xế thành công", response);
    }

    @GetMapping("/api/orders/{orderId}/rating")
    public ApiResponse<ShipperRatingResponse> getOrderRating(@PathVariable Long orderId) {
        ShipperRatingResponse response = shipperRatingService.getRatingByOrderId(orderId);
        return ApiResponse.success("Lấy thông tin đánh giá đơn hàng thành công", response);
    }

    @GetMapping("/api/shippers/{shipperId}/ratings")
    public ApiResponse<ShipperRatingSummaryResponse> getShipperRatings(@PathVariable Long shipperId) {
        ShipperRatingSummaryResponse response = shipperRatingService.getShipperRatingSummary(shipperId);
        return ApiResponse.success("Lấy tổng hợp đánh giá tài xế thành công", response);
    }
}
