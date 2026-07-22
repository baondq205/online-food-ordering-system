package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.RefreshToken;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.RefreshTokenRepository;
import com.ndqb.foodordering.service.RefreshTokenService;
import com.ndqb.foodordering.service.UserService;
import com.ndqb.foodordering.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RefreshTokenServiceImpl implements RefreshTokenService {

    @Value("${jwt.refresh-expiration}")
    private Long refreshTokenExpirationMs;

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserService userService;

    @Transactional
    public RefreshToken createRefreshToken(Integer userId) {
        User user = userService.getUserById(userId);

        refreshTokenRepository.deleteAllByUserId(userId);

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setUser(user);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenExpirationMs));
        refreshToken.setRevoked(false);

        return refreshTokenRepository.save(refreshToken);
    }

    public Optional<RefreshToken> findByToken(String token) {
        return refreshTokenRepository.findByToken(token);
    }

    public RefreshToken verifyExpiration(RefreshToken refreshToken) {
        if (refreshToken.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshToken.setRevoked(true);
            throw new RuntimeException("Refresh token đã hết hạn!");
        }
        return refreshToken;
    }

    public String refreshToken(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Refresh token không tồn tại!"));

        if (refreshToken.getRevoked()) {
            throw new RuntimeException("Refresh token đã thu hồi");
        }

        RefreshToken verifiedToken = this.verifyExpiration(refreshToken);
        User user = verifiedToken.getUser();

        return JwtUtils.generateToken(user);
    }

    @Transactional
    public void revokeAllUserToken(Integer userId) {
        refreshTokenRepository.deleteAllByUserId(userId);
    }
}
