package com.ndqb.foodordering.service;

import java.math.BigDecimal;
import java.util.List;

public interface ShipperService {
    void updateLocation(Long shipperId, double latitude, double longitude);
    List<Long> findNearByAvailableShippers(double restaurantLatitude, double restaurantLongitude, double radiusKm);
    void markOffline(Long shipperId);
}
