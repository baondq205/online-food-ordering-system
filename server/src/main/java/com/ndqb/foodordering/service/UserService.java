package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.pojo.User;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserService {
    Page<UserResponse> getUsers(Map<String, String> params, Pageable pageable);

    User getUserById(Long id);

    User getUserEntityByUsername(String username);

    UserResponse getUserByUsername(String username);

    UserResponse registerUser(UserRequest rq);

    UserResponse updateUser(Long userId, UserRequest rq);

    UserResponse setUserRole(Long userId, Set<Long> roleIds);

    UserResponse removeUserRole(Long userId, Set<Long> roleIds);

    void deleteUser(Long id);

    void changePassword(String username, String oldPassword, String newPassword);
}
