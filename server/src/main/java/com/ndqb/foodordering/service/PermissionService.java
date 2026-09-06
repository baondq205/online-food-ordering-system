package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.PermissionResponse;
import com.ndqb.foodordering.pojo.Permission;

import java.util.List;

public interface PermissionService {
    Permission getPermissionById(Long permissionId);
    List<PermissionResponse> getPermissions();
}
