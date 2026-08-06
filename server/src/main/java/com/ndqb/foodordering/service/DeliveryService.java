package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.DeliveryRouteRequest;
import com.ndqb.foodordering.dto.response.DeliveryRouteResponse;

public interface DeliveryService {
    DeliveryRouteResponse caculateDeliveryRoute(DeliveryRouteRequest request);
}
