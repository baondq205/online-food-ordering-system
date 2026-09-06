package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.RoleRequest;
import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.exception.DuplicateResourceException;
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
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;
    private final PermissionService permissionService;
    private final RoleMapper roleMapper;

    @Override
    @Transactional
    public List<RoleResponse> getRoles() {
        List<Role> roles = roleRepository.findAll();
        return roles.stream().map(roleMapper::toResponse).toList();
    }

    @Override
    public Role getRoleById(Long roleId) {
        return roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại"));
    }

    @Override
    @Transactional
    public Role getRoleByName(String roleName) {
        return roleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại"));
    }

    @Override
    @Transactional
    public RoleResponse createRole(RoleRequest request) {
        Role role = new Role();

        Set<String> roleNames = roleRepository.findAll()
                                .stream().map(Role::getRoleName)
                                .collect(Collectors.toSet());
        if (roleNames.contains(request.getRoleName())) {
            throw new DuplicateResourceException("Tên role đã tồn tại!");
        }

        role.setRoleName(request.getRoleName());
        role.setUpdatedAt(LocalDateTime.now());

        Role savedRole = roleRepository.save(role);

        if (request.getPermissionIds() != null && !request.getPermissionIds().isEmpty()) {
            return this.assignPermissionsToRole(savedRole.getId(), request.getPermissionIds());
        }

        return roleMapper.toResponse(savedRole);
    }

    @Override
    @Transactional
    public RoleResponse updateRole(Long roleId, RoleRequest request) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role không tồn tại"));

        if (request.getRoleName() != null && !request.getRoleName().isEmpty()) {
            role.setRoleName(request.getRoleName());
        }

        RoleResponse response = roleMapper.toResponse(role);

        if (request.getPermissionIds() != null && !request.getPermissionIds().isEmpty()) {
            response = this.assignPermissionsToRole(roleId, request.getPermissionIds());
        }

        return response;
    }

    @Transactional
    @Override
    public RoleResponse assignPermissionsToRole(Long roleId, Set<Long> permissionIds) {
        Role role = this.getRoleById(roleId);
        Set<Permission> existedPermissions = role.getPermissions();

        Set<Permission> newPermissions = permissionIds.stream()
                .map(permissionService::getPermissionById)
                .collect(Collectors.toSet());

        newPermissions.removeAll(existedPermissions);

        if (!newPermissions.isEmpty()) {
            role.getPermissions().addAll(newPermissions);
            role.setUpdatedAt(LocalDateTime.now());
        }

        Role savedRole =  roleRepository.save(role);

        return roleMapper.toResponse(savedRole);
    }

    @Override
    @Transactional
    public RoleResponse removePermissionFromRole(Long roleId, Set<Long> permissionIds) {
        Role role = this.getRoleById(roleId);

        if (!permissionIds.isEmpty()) {
            role.getPermissions().removeIf(
                    permission -> permissionIds.contains(permission.getId()));
            role.setUpdatedAt(LocalDateTime.now());
        }

        Role savedRole =  roleRepository.save(role);

        return roleMapper.toResponse(savedRole);
    }

    @Override
    @Transactional
    public void deleteRole(Long roleId) {
        Role role = this.getRoleById(roleId);
        if (role.getUsers() != null && !role.getUsers().isEmpty()) {
            throw new IllegalStateException("Không thể xóa vai trò đang có " + role.getUsers().size() + " người dùng liên kết");
        }
        roleRepository.delete(role);
    }
}
