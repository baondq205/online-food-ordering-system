package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.RoleRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.service.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @GetMapping
    public ApiResponse<List<RoleResponse>> list(){
        List<RoleResponse> roles = roleService.getRoles();
        return ApiResponse.success(roles);
    }

    @PostMapping
    public ApiResponse<RoleResponse> create(@Valid @RequestBody RoleRequest request) {
        return ApiResponse.created("Tạo role thành công",
                                            roleService.createRole(request));
    }

    @PatchMapping("/{id}")
    public ApiResponse<RoleResponse> update(@PathVariable("id") Long id,
                                            @RequestBody RoleRequest request) {
        return ApiResponse.success("Cập nhật role thành công",
                                            roleService.updateRole(id, request));
    }

    @PutMapping("/{id}/remove-permission")
    public  ApiResponse<RoleResponse> removePermission(@PathVariable("id") Long id,
                                                       @RequestBody Set<Long> permissionIds) {
        return ApiResponse.success("Xóa quyền thành công",
                                        roleService.removePermissionFromRole(id,permissionIds));
    }

}
