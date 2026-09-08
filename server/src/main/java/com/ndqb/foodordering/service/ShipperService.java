package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.ShipperRequest;
import com.ndqb.foodordering.dto.response.ShipperResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ShipperService {
    ShipperResponse registerShipper(String username, ShipperRequest shipperRequest, MultipartFile avatar);
    ShipperResponse updateApproval(Long id);
    void updateLocation(Long shipperId, double latitude, double longitude);
    List<Long> findNearByAvailableShippers(double restaurantLatitude, double restaurantLongitude, double radiusKm);
    ShipperResponse updateStatus(Long shipperId, String status);
    ShipperResponse getCurrentShipper(String username);
}
