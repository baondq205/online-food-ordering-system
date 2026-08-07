package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.LoginRequest;
import com.ndqb.foodordering.dto.response.AuthResponse;
import com.ndqb.foodordering.pojo.RefreshToken;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.service.AuthService;
import com.ndqb.foodordering.service.RefreshTokenService;
import com.ndqb.foodordering.service.UserService;
import com.ndqb.foodordering.utils.JwtUtils;


import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokenService;

    @Override
    @Transactional
    public AuthResponse authenticate(LoginRequest rq) {
        User user = userService.getUserByUsername(rq.getUsername());
        if (!passwordEncoder.matches(rq.getPassword(), user.getPassword())) {
            throw new BadCredentialsException(
                    "Tên đăng nhập hoặc mật khẩu không đúng!"
            );
        }

        String accessToken = JwtUtils.generateToken(user);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getId());

        return new AuthResponse(accessToken, refreshToken.getToken());
    }
}
