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
import com.ndqb.foodordering.repository.specification.UserSpecification;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.UserService;
import com.ndqb.foodordering.service.WalletService;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepo;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;
    private final CustomerService customerService;
    private final WalletService walletService;

    @Override
    @Transactional(readOnly = true)
    public Page<UserResponse> getUsers(Map<String, String> params, Pageable pageable) {
        Specification<User> spec = UserSpecification.getUsers(params);
        return userRepo.findAll(spec, pageable).map(userMapper::toResponse);
    }

    @Override
    @Transactional
    public User getUserById(Long id) {
        return userRepo.findById(id)
        .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));
    }

    @Override
    public User getUserEntityByUsername(String username) {
        return userRepo.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("Người dùng không tồn tại"));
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
    public UserResponse registerUser(UserRequest request) {
        if (userRepo.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("Tên tài khoản đã tồn tại");
        }
        User user = createUser(request);

        User savedUser = userRepo.save(user);

        customerService.createCustomer(savedUser);
        walletService.createWallet(savedUser);

        return userMapper.toResponse(savedUser);
    }

    private User createUser(UserRequest request) {
        User user = new User();
        user.setFullName(request.getFullName());
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        if (request.getRoleIds() != null) {
            List<Role> roles = new ArrayList<>();
            for (Long roleId : request.getRoleIds()) {
                roleRepository.findById(roleId).ifPresent(roles::add);
            }
            user.getRoles().addAll(roles);
        } else {
            Role customerRole = roleRepository.findById(2L)
                    .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại"));
            user.getRoles().add(customerRole);
        }

        return user;
    }

    @Override
    @Transactional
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
        if (request.getAddress() != null) {
            user.setAddress(request.getAddress());
        }

        User savedUser = userRepo.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Override
    @Transactional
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
    @Transactional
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

    @Override
    @Transactional
    public void changePassword(String username, String oldPassword, String newPassword) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("Người dùng không tồn tại"));

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu không trùng khớp");
        }

        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu mới không thể trùng với mật khẩu cũ");
        }
        else {
            user.setPassword(passwordEncoder.encode(newPassword));
        }
        userRepo.save(user);
    }
}
