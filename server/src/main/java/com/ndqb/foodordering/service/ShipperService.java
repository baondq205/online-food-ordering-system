package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.ShipperRequest;
import com.ndqb.foodordering.dto.response.ShipperResponse;
import com.ndqb.foodordering.dto.response.ShipperIncomeResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ShipperService {
    ShipperResponse registerShipper(String username, ShipperRequest shipperRequest, MultipartFile avatar);
    List<ShipperResponse> getShippers();
    ShipperResponse updateApproval(Long id);
    void updateLocation(Long shipperId, double latitude, double longitude);
    com.ndqb.foodordering.dto.response.ShipperLocationResponse getLocation(Long shipperId);
    List<Long> findNearByAvailableShippers(double restaurantLatitude, double restaurantLongitude, double radiusKm);
    ShipperResponse updateStatus(Long shipperId, String status);
    ShipperIncomeResponse getIncome(String username);
    ShipperResponse getCurrentShipper(String username);
    ShipperResponse updateAvatar(String username, MultipartFile avatar);
}
