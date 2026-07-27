package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.pojo.Role;
import com.ndqb.foodordering.pojo.User;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public interface UserService {
    User getUserById(Long id);
    User getUserByUsername(String username);
    UserResponse createUser(UserRequest rq);
    UserResponse updateUser(Long userId,UserRequest rq);
    List<UserResponse> getAllUser(Map<String, String> params);
    UserResponse setUserRole(Long userId, Set<Long> roleIds);
    UserResponse removeUserRole(Long userId, Set<Long> roleIds);
}
