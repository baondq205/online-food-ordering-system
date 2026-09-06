package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.RoleRequest;
import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.pojo.Role;

import java.util.List;
import java.util.Set;

public interface RoleService {
    List<RoleResponse> getRoles();
    Role getRoleById(Long roleId);
    Role getRoleByName(String roleName);
    RoleResponse createRole(RoleRequest rq);
    RoleResponse updateRole(Long roleId, RoleRequest request);
    RoleResponse assignPermissionsToRole(Long roleId, Set<Long> permissionIds);
    RoleResponse removePermissionFromRole(Long roleId, Set<Long> permissionIds);
    void deleteRole(Long roleId);
}
