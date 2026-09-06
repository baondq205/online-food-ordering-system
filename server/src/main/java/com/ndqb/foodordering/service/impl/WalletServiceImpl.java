package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.WalletResponse;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.WalletMapper;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.pojo.Wallet;
import com.ndqb.foodordering.repository.WalletRepository;
import com.ndqb.foodordering.service.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WalletServiceImpl implements WalletService {

    private final WalletRepository walletRepository;
    private final WalletMapper walletMapper;

    @Override
    @Transactional
    public void createWallet(User user) {
        Wallet wallet = new Wallet();
        wallet.setUser(user);
        walletRepository.save(wallet);
    }

    @Override
    @Transactional
    public WalletResponse getWalletByUserName(String username) {
        Wallet wallet = walletRepository.findWalletByUser_Username(username)
                .orElseThrow(() -> new ResourceNotFoundException("Ví không tồn tại"));
        return walletMapper.toResponse(wallet);
    }

    @Override
    @Transactional
    public Wallet getWalletById(Long id) {
        return walletRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ví không tồn tại"));
    }

    @Override
    public Wallet getWalletByName(String username) {
        return walletRepository.findWalletByUser_Username(username)
                .orElseThrow(() -> new ResourceNotFoundException("Ví không tồn tại"));
    }
}
