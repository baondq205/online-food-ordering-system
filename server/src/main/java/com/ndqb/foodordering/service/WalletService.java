package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.WalletResponse;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.pojo.Wallet;

public interface WalletService {
    void createWallet(User user);
    WalletResponse getWalletByUserName(String username);
    Wallet getWalletById(Long id);
    Wallet getWalletByName(String username);
    Wallet getWalletByUserId(Long userId);
}
