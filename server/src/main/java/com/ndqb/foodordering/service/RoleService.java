package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.pojo.Role;

import java.util.Set;

public interface RoleService {
    Role getRoleById(Integer roleId);
    RoleResponse assignPermissionsToRole(Integer roleId, Set<Integer> permissionIds);
}
