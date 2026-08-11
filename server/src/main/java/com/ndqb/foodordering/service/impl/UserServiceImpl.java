package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.exception.DuplicateResourceException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.exception.UserNotFoundException;
import com.ndqb.foodordering.mapper.UserMapper;
import com.ndqb.foodordering.pojo.Role;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.RoleRepository;
import com.ndqb.foodordering.repository.UserRepository;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.UserService;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.*;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepo;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;
    private final CustomerService customerService;

    @Override
    public User getUserById(Long id) {
        return userRepo.findById(id).orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));
    }

    @Override
    @Transactional
    public UserResponse getUserByUsername(String username) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse createUser(UserRequest rq) {
        User user = new User();
        if (userRepo.existsByUsername(rq.getUsername())) {
            throw new DuplicateResourceException("Tên tài khoản đã tồn tại");
        }

        user.setFullName(rq.getFullName());
        user.setUsername(rq.getUsername());
        user.setPassword(passwordEncoder.encode(rq.getPassword()));
        user.setEmail(rq.getEmail());
        user.setPhone(rq.getPhone());
        Role customerRole = roleRepository.findById(2L)
                .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại"));
        user.getRoles().add(customerRole);

        User savedUser = userRepo.save(user);
        customerService.createCustomer(savedUser);

        return userMapper.toResponse(savedUser);
    }

    @Override
    public UserResponse updateUser(Long userId, UserRequest request) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại!"));

        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }
        if (request.getEmail() != null) {
            user.setEmail(request.getEmail());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }

        User savedUser = userRepo.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Override
    @Transactional
    public Page<UserResponse> getAllUser(@RequestParam Map<String, String> params) {
        String fullNameValue = params.get("fullName");
        String roleValue = params.get("roleId");
        int page = 0;
        if (params.containsKey("page") && !params.get("page").isBlank()) {
            try {
                page = Integer.parseInt(params.get("page"));
            } catch (NumberFormatException e) {
                page = 0;
            }
        }

        Pageable pageable = PageRequest.of(page, 10);

        String fullName = fullNameValue == null || fullNameValue.isBlank()
                ? null
                : fullNameValue.trim();

        Long roleId = roleValue == null || roleValue.isBlank()
                ? null
                : Long.parseLong(roleValue);

        Page<User> users = userRepo.searchUsers(
                fullName,
                roleId,
                pageable);

        return users.map(userMapper::toResponse);
    }

    @Override
    public UserResponse setUserRole(Long userId, Set<Long> roleIds) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại!"));

        Set<Role> roleExisted = new HashSet<>(user.getRoles());

        Set<Role> newRoles = new HashSet<>();
        for (Long roleId : roleIds) {
            Role role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại!"));
            newRoles.add(role);
        }

        newRoles.removeAll(roleExisted);

        if (!newRoles.isEmpty()) {
            user.getRoles().addAll(newRoles);
        }
        User savedUser = userRepo.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Override
    public UserResponse removeUserRole(Long userId, Set<Long> roleIds) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));

        Set<Role> userRoles = new HashSet<>(user.getRoles());

        Set<Role> roles = new HashSet<>();
        for (Long roleId : roleIds) {
            Role role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại!"));
            roles.add(role);
        }

        roles.removeAll(userRoles);

        if (!roles.isEmpty()) {
            throw new ResourceNotFoundException("Người dùng không có vai trò này!");
        }

        user.getRoles().removeIf(
                role -> roleIds.contains(role.getId()));

        User savedUser = userRepo.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Override
    public void deleteUser(Long id) {
       User user = userRepo.findById(id).orElseThrow(() -> new UserNotFoundException("Người dùng không tồn tại"));
       user.setIsActive(false);
       userRepo.save(user);
    }

}
