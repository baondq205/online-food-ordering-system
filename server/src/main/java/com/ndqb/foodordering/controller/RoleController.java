package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.RoleRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.pojo.Role;
import com.ndqb.foodordering.service.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @GetMapping("/secure/roles")
    public ApiResponse<List<RoleResponse>> list(){
        List<RoleResponse> roles = roleService.getRoles();
        return ApiResponse.success(roles);
    }

    @PostMapping("/secure/roles/create")
    public ApiResponse<RoleResponse> create(@Valid @RequestBody RoleRequest request) {
        return ApiResponse.created("Tạo role thành công",
                                            roleService.createRole(request));
    }

    @PatchMapping("/secure/roles/{roleId}/update")
    public ApiResponse<RoleResponse> update(@PathVariable("roleId") Integer roleId,
                                            @RequestBody RoleRequest request) {
        return ApiResponse.success("Cập nhật role thành công",
                                            roleService.updateRole(roleId, request));
    }

    @PutMapping("/secure/roles/{roleId}/remove-permission")
    public  ApiResponse<RoleResponse> removePermission(@PathVariable("roleId") Integer roleId,
                                                       @RequestBody Set<Integer> permissionIds) {
        return ApiResponse.success("Xóa quyền thành công",
                                        roleService.removePermissionFromRole(roleId,permissionIds));
    }

}
