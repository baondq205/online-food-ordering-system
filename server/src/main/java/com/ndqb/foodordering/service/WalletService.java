package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.WalletResponse;
import com.ndqb.foodordering.enums.TransactionType;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.pojo.Wallet;

import java.math.BigDecimal;

public interface WalletService {
    void createWallet(User user);
    WalletResponse getWalletByUserName(String username);
    Wallet getWalletById(Long id);
    Wallet getWalletByName(String username);
    Wallet getWalletByUserId(Long userId);
    WalletResponse payInvoice(String username, Long invoiceId);
    WalletResponse updateBalance(Long userId, BigDecimal amount, TransactionType transactionType);
}
