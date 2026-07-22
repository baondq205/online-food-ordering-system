package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.RoleMapper;
import com.ndqb.foodordering.pojo.Permission;
import com.ndqb.foodordering.pojo.Role;
import com.ndqb.foodordering.repository.RoleRepository;
import com.ndqb.foodordering.service.PermissionService;
import com.ndqb.foodordering.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;
    private final PermissionService permissionService;
    private final RoleMapper roleMapper;

    @Override
    public Role getRoleById(Integer roleId) {
        return roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại"));
    }

    @Transactional
    @Override
    public RoleResponse assignPermissionsToRole(Integer roleId, Set<Integer> permissionIds) {
        Role role = this.getRoleById(roleId);
        Set<Permission> existedPermissions = role.getPermissions();

        Set<Permission> newPermissions = permissionIds.stream()
                .map(permissionService::getPermissionById)
                .collect(Collectors.toSet());

        newPermissions.removeAll(existedPermissions);
        if (!newPermissions.isEmpty()) {
            role.getPermissions().addAll(newPermissions);

        }
        Role savedRole =  roleRepository.save(role);

        return roleMapper.toResponse(savedRole);
    }
}
