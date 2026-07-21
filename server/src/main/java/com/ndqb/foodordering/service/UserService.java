package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.pojo.User;

import java.util.Optional;

public interface UserService {
    User getUserById(Integer id);
    User getUserByUsername(String username);
    UserResponse createUser(UserRequest rq);

}
