package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.WalletTransactionResponse;
import com.ndqb.foodordering.enums.TransactionType;
import com.ndqb.foodordering.pojo.WalletTransaction;

import java.math.BigDecimal;
import java.util.List;

public interface WalletTransactionService {
    WalletTransactionResponse createWalletTransaction(Long walletId, BigDecimal amount, TransactionType type);
    List<WalletTransactionResponse> getTransactionsByUsername(String username);
}
