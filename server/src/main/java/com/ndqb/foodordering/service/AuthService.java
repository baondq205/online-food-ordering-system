package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.LoginRequest;
import com.ndqb.foodordering.dto.response.LoginResponse;

public interface AuthService {
    LoginResponse authenticate(LoginRequest rq);
}
