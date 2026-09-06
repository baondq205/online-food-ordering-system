package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.PermissionResponse;
import com.ndqb.foodordering.service.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    @GetMapping
    public ApiResponse<List<PermissionResponse>> list() {
        return ApiResponse.success(permissionService.getPermissions());
    }
}
