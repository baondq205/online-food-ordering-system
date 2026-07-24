package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.exception.DuplicateResourceException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.UserMapper;
import com.ndqb.foodordering.pojo.Role;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.RoleRepository;
import com.ndqb.foodordering.repository.UserRepository;
import com.ndqb.foodordering.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepo;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;


    @Override
    public User getUserById(Integer id) {
        return userRepo.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Override
    public User getUserByUsername(String username) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
        return user;
    }

    @Override
    public UserResponse createUser(UserRequest rq) {
        User user = new User();
        if (userRepo.existsByUsername(rq.getUsername())) {
            throw new DuplicateResourceException("Username existed");
        }
        user.setFullName(rq.getFullName());
        user.setUsername(rq.getUsername());
        user.setPassword(passwordEncoder.encode(rq.getPassword()));
        user.setEmail(rq.getEmail());
        user.setPhone(rq.getPhone());

        User savedUser = userRepo.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Override
    public UserResponse updateUser(Integer userId, UserRequest rq) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại!"));

        if (rq.getFullName() != null) {
            user.setFullName(rq.getFullName());
        }
        if (rq.getEmail() != null) {
            user.setEmail(rq.getEmail());
        }
        if (rq.getPhone() != null) {
            user.setPhone(rq.getPhone());
        }

        Set<Role> roles = new HashSet<>();
        roles.add(roleRepository.findByRoleName("CUSTOMER")
                .orElseThrow(() ->new ResourceNotFoundException("Vai trò không tồn tại")));
        user.setRoles(roles);

        User savedUser = userRepo.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Override
    public List<UserResponse> getAllUser(@RequestParam Map<String, String> params) {
        String fullNameValue = params.get("fullName");
        String roleValue = params.get("roleId");
        String isActiveValue = params.get("isActive");

        String fullName = fullNameValue == null || fullNameValue.isBlank()
                ? null
                : fullNameValue.trim();

        Integer roleId = roleValue == null || roleValue.isBlank()
                ? null
                : Integer.parseInt(roleValue);

        Boolean isActive = isActiveValue == null || isActiveValue.isBlank()
                ? null
                : Boolean.parseBoolean(isActiveValue);

        List<User> users = userRepo.searchUsers(
                fullName,
                isActive,
                roleId
        );

        return users.stream()
                .map(userMapper::toResponse)
                .toList();
    }

    @Override
    public UserResponse setUserRole(Integer userId, Set<Integer> roleIds) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại!"));

        Set<Role> roleExisted = new HashSet<>(user.getRoles());

        Set<Role> newRoles = new HashSet<>();
        for (Integer roleId : roleIds) {
            Role role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại!"));
            newRoles.add(role);
        }

        newRoles.removeAll(roleExisted);

        if (!newRoles.isEmpty()) {
            user.getRoles().addAll(newRoles);
        }
        User savedUser =  userRepo.save(user);
        return  userMapper.toResponse(savedUser);
    }

    @Override
    public UserResponse removeUserRole(Integer userId, Set<Integer> roleIds) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));

        Set<Role> userRoles = new HashSet<>(user.getRoles());

        Set<Role> roles = new HashSet<>();
        for (Integer roleId : roleIds) {
            Role role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new ResourceNotFoundException("Vai trò không tồn tại!"));
            roles.add(role);
        }

        roles.removeAll(userRoles);

        if (!roles.isEmpty()) {
            throw new ResourceNotFoundException("Người dùng không có vai trò này!");
        }

        user.getRoles().removeIf(
                role -> roleIds.contains(role.getId())
        );

        User savedUser =  userRepo.save(user);
        return  userMapper.toResponse(savedUser);
    }

}
