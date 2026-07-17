package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.LoginRequest;
import com.ndqb.foodordering.dto.response.LoginResponse;
import com.ndqb.foodordering.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest rq) {
        LoginResponse res = authService.authenticate(rq);
        return ResponseEntity.ok(res);
    }
}
