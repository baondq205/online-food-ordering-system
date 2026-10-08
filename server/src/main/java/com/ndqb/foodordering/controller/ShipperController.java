package com.ndqb.foodordering.controller;

import java.security.Principal;

import com.ndqb.foodordering.aspect.annotation.CheckPermission;
import com.ndqb.foodordering.dto.request.ShipperRequest;
import com.ndqb.foodordering.dto.response.*;
import com.ndqb.foodordering.service.ShipperRatingService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.ndqb.foodordering.dto.request.ShipperLocationRequest;
import com.ndqb.foodordering.service.ShipperService;
import com.ndqb.foodordering.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shippers")
@RequiredArgsConstructor
@CrossOrigin
public class ShipperController {
    private final ShipperService shipperService;
    private final UserService userService;
    private final ShipperRatingService shipperRatingService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ShipperResponse> create(@ModelAttribute ShipperRequest shipperRequest,
                                               Principal principal,
                                               @RequestParam MultipartFile avatar) {
        return ApiResponse.created("Đăng ký shipper thành công",
                shipperService.registerShipper(principal.getName(),shipperRequest,avatar));
    }

    @GetMapping
    @CheckPermission({ "GET_SHIPPERS" })
    public ApiResponse<List<ShipperResponse>> list() {
        return ApiResponse.success("Lấy danh sách shipper thành công", shipperService.getShippers());
    }

    @PatchMapping("/{id}/approval")
    @CheckPermission({"APPROVE_SHIPPER"})
    public ApiResponse<ShipperResponse> updateApproval(@PathVariable Long id) {
        return ApiResponse.success(shipperService.updateApproval(id));
    }

    @PutMapping("/location")
    public ApiResponse<?> updateLocation(Principal principal, @Valid @RequestBody ShipperLocationRequest request) {
        UserResponse user = userService.getUserByUsername(principal.getName());
        shipperService.updateLocation(user.getId(), request.getLatitude(), request.getLongitude());
        return ApiResponse.success("Cập nhật vị trí thành công", Map.of("latitude", request.getLatitude(),
                "longitude",request.getLongitude() ));
    }

    @PatchMapping("/status")
    public ApiResponse<ShipperResponse> offline(Principal principal, @RequestParam String status) {
        UserResponse user = userService.getUserByUsername(principal.getName());
        return ApiResponse.success("Cập nhật trạng thái offline thành công",
                shipperService.updateStatus(user.getId(), status));
    }

    @GetMapping("/me")
    public ApiResponse<ShipperResponse> getMyProfile(Principal principal) {
        return ApiResponse.success("Lấy thông tin shipper thành công",
                shipperService.getCurrentShipper(principal.getName()));
    }

    @PatchMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<ShipperResponse> updateMyAvatar(Principal principal,
                                                       @RequestParam("avatar") MultipartFile avatar) {
        return ApiResponse.success("Cập nhật ảnh đại diện thành công",
                shipperService.updateAvatar(principal.getName(), avatar));
    }

    @GetMapping("/me/income")
    public ApiResponse<ShipperIncomeResponse> getMyIncome(Principal principal) {
        return ApiResponse.success("Lấy thu nhập shipper thành công",
                shipperService.getIncome(principal.getName()));
    }

    @GetMapping("/{shipperId}/ratings")
    public ApiResponse<ShipperRatingSummaryResponse> getShipperRatings(@PathVariable Long shipperId) {
        ShipperRatingSummaryResponse response = shipperRatingService.getShipperRatingSummary(shipperId);
        return ApiResponse.success("Lấy tổng hợp đánh giá tài xế thành công", response);
    }
}
