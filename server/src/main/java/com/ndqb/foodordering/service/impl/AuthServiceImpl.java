package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.LoginRequest;
import com.ndqb.foodordering.dto.response.LoginResponse;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.service.AuthService;
import com.ndqb.foodordering.service.UserService;
import com.ndqb.foodordering.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;


    @Override
    public LoginResponse authenticate(LoginRequest rq) {
        User user = userService.getUserByUsername(rq.getUsername());
        if (!passwordEncoder.matches(rq.getPassword(), user.getPassword())) {
            throw new BadCredentialsException(
                    "Username hoặc mật khẩu không chính xác"
            );
        }
        String jwtToken = JwtUtils.generateToken(user);
        return new LoginResponse(jwtToken);
    }
}
