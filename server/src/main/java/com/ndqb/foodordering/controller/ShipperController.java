package com.ndqb.foodordering.controller;

import java.security.Principal;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ndqb.foodordering.dto.request.ShipperLocationRequest;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.service.ShipperService;
import com.ndqb.foodordering.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/shipper")
@RequiredArgsConstructor
public class ShipperController {
    private final ShipperService shipperService;
    private final UserService userService;

    @PutMapping("/location")
    public void updateLocation(Principal principal, @Valid @RequestBody ShipperLocationRequest request) {
        UserResponse user = userService.getUserByUsername(principal.getName());
        shipperService.updateLocation(user.getId(), request.getLatitude(), request.getLongitude());
    }

    @PostMapping("/offline")
    public void offline(Principal principal) {
        UserResponse user = userService.getUserByUsername(principal.getName());
        shipperService.markOffline(user.getId());
    }
}
