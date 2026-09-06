package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.ShipperRatingRequest;
import com.ndqb.foodordering.dto.response.ShipperRatingResponse;
import com.ndqb.foodordering.dto.response.ShipperRatingSummaryResponse;

public interface ShipperRatingService {
    ShipperRatingResponse rateShipper(Long orderId, String customerUsername, ShipperRatingRequest request);
    ShipperRatingResponse getRatingByOrderId(Long orderId);
    ShipperRatingSummaryResponse getShipperRatingSummary(Long shipperId);
}
