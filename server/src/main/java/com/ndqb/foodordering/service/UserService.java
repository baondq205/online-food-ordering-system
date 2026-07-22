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
    User getUserById(Integer id);
    User getUserByUsername(String username);
    UserResponse createUser(UserRequest rq);
    UserResponse updateUser(Integer userId,UserRequest rq);
    List<UserResponse> getAllUser(Map<String, String> params);
    UserResponse setUserRole(Integer userId, Set<Integer> roleIds);
    UserResponse removeUserRole(Integer userId, Set<Integer> roleIds);
}
