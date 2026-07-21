package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.LoginRequest;
import com.ndqb.foodordering.dto.request.RefreshTokenRequest;
import com.ndqb.foodordering.dto.response.AuthResponse;
import com.ndqb.foodordering.service.AuthService;
import com.ndqb.foodordering.service.RefreshTokenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final RefreshTokenService refreshTokenService;

    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest rq) {
        AuthResponse res = authService.authenticate(rq);
        return ResponseEntity.ok(res);
    }

    @PostMapping("secure/refresh-token")
    public ResponseEntity<?> refreshToken(@Valid @RequestBody RefreshTokenRequest rq) {
        String accessToken = refreshTokenService.refreshToken(rq.getToken());
        return ResponseEntity.ok(Map.of("accessToken", accessToken));
    }
}
