package com.ndqb.foodordering.service;

import com.ndqb.foodordering.pojo.RefreshToken;

import java.util.Optional;

public interface RefreshTokenService {
    RefreshToken createRefreshToken(Long userId);
    Optional<RefreshToken> findByToken(String token);
    RefreshToken verifyExpiration(RefreshToken refreshToken);
    String refreshToken(String token);
    void revokeAllUserToken(Long userId);
}
