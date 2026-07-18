package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.exception.DuplicateResourceException;
import com.ndqb.foodordering.mapper.UserMapper;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.UserRepository;
import com.ndqb.foodordering.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepo;

    private final UserMapper userMapper;

    private final PasswordEncoder passwordEncoder;

    @Override
    public User getUserById(Integer id) {
        return userRepo.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Override
    public User getUserByUsername(String username) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("Không tìm thấy user: " + username));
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


}
