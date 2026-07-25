package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.RoleRequest;
import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.pojo.Role;

import java.util.List;
import java.util.Set;

public interface RoleService {
    List<RoleResponse> getRoles();
    Role getRoleById(Integer roleId);
    RoleResponse createRole(RoleRequest rq);
    RoleResponse updateRole(Integer roleId, RoleRequest request);
    RoleResponse assignPermissionsToRole(Integer roleId, Set<Integer> permissionIds);
    RoleResponse removePermissionFromRole(Integer roleId, Set<Integer> permissionIds);
}
