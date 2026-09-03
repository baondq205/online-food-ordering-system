package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.LoginRequest;
import com.ndqb.foodordering.dto.request.RefreshTokenRequest;
import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.AuthResponse;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.service.AuthService;
import com.ndqb.foodordering.service.RefreshTokenService;
import com.ndqb.foodordering.service.UserService;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin
public class AuthController {

    private final AuthService authService;
    private final RefreshTokenService refreshTokenService;
    private final UserService userService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UserResponse> createUser(@Valid @RequestBody UserRequest request) {
        return ApiResponse.created("Tạo tài khoản thành công!", userService.registerUser(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        AuthResponse response = authService.authenticate(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        String accessToken = refreshTokenService.refreshToken(request.getToken());
        return ResponseEntity.ok(Map.of("accessToken", accessToken));
    }
}
