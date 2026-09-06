package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.aspect.annotation.CheckPermission;
import com.ndqb.foodordering.dto.request.RoleRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.service.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @GetMapping
    @CheckPermission({ "VIEW_ROLES" })
    public ApiResponse<List<RoleResponse>> list() {
        List<RoleResponse> roles = roleService.getRoles();
        return ApiResponse.success(roles);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @CheckPermission({ "CREATE_ROLE" })
    public ApiResponse<RoleResponse> create(@Valid @RequestBody RoleRequest request) {
        return ApiResponse.created("Tạo role thành công",
                roleService.createRole(request));
    }

    @PatchMapping("/{id}")
    @CheckPermission({ "UPDATE_ROLE" })
    public ApiResponse<RoleResponse> update(@PathVariable Long id,
            @RequestBody RoleRequest request) {
        return ApiResponse.success("Cập nhật role thành công",
                roleService.updateRole(id, request));
    }

    @PutMapping("/{id}/assign-permission")
    @CheckPermission({ "ASSIGN_PERMISSION" })
    public ApiResponse<RoleResponse> assignPermission(@PathVariable Long id,
            @RequestBody Set<Long> permissionIds) {
        return ApiResponse.success("Gán quyền thành công vào role",
                roleService.assignPermissionsToRole(id, permissionIds));
    }

    @PutMapping("/{id}/remove-permission")
    @CheckPermission({ "REMOVE_PERMISSION" })
    public ApiResponse<RoleResponse> removePermission(@PathVariable Long id,
            @RequestBody Set<Long> permissionIds) {
        return ApiResponse.success("Xóa quyền khỏi role thành công",
                roleService.removePermissionFromRole(id, permissionIds));
    }

    @DeleteMapping("/{id}")
    @CheckPermission({ "DELETE_ROLE" })
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ApiResponse<Void> delete(@PathVariable Long id) {
        roleService.deleteRole(id);
        return ApiResponse.success("Xóa role thành công", null);
    }
}
