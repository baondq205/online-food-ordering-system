package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.LoginRequest;
import com.ndqb.foodordering.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse authenticate(LoginRequest rq);
}
