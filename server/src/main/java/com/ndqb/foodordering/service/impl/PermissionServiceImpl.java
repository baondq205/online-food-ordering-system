package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.PermissionResponse;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.Permission;
import com.ndqb.foodordering.repository.PermissionRepository;
import com.ndqb.foodordering.service.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PermissionServiceImpl implements PermissionService {

    private final PermissionRepository permissionRepository;

    @Override
    public Permission getPermissionById(Long permissionId) {
        return permissionRepository.findById(permissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Quyền không tồn tại!"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getPermissions() {
        return permissionRepository.findAll()
                .stream()
                .map(permission -> new PermissionResponse(permission.getId(), permission.getPermissionName()))
                .toList();
    }
}
