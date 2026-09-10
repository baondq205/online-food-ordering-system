package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.WalletTransactionResponse;
import com.ndqb.foodordering.enums.TransactionStatus;
import com.ndqb.foodordering.enums.TransactionType;
import com.ndqb.foodordering.exception.InsufficientBalanceException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.WalletTransactionMapper;
import com.ndqb.foodordering.pojo.Wallet;
import com.ndqb.foodordering.pojo.WalletTransaction;
import com.ndqb.foodordering.repository.WalletRepository;
import com.ndqb.foodordering.repository.WalletTransactionRepository;
import com.ndqb.foodordering.service.WalletService;
import com.ndqb.foodordering.service.WalletTransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class WalletTransactionServiceImpl implements WalletTransactionService {

    private final WalletRepository walletRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final WalletTransactionMapper walletTransactionMapper;

    @Override
    @Transactional
    public WalletTransactionResponse createWalletTransaction(Long walletId, BigDecimal amount, TransactionType type) {
        Wallet wallet =  walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Ví không tồn tại"));

        BigDecimal currentBalance = wallet.getBalance() != null ? wallet.getBalance() : BigDecimal.ZERO;
        BigDecimal newBalance = this.updateBalance(type, wallet, amount);
        walletRepository.save(wallet);

        WalletTransaction trans = new WalletTransaction();
        trans.setWallet(wallet);
        trans.setAmount(amount);
        trans.setType(type);
        trans.setStatus(TransactionStatus.SUCCESS);
        trans.setBalanceBefore(currentBalance);
        trans.setBalanceAfter(newBalance);
        trans = walletTransactionRepository.save(trans);
        return walletTransactionMapper.toResponse(trans);
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<WalletTransactionResponse> getTransactionsByUsername(String username) {
        java.util.List<WalletTransaction> transactions = walletTransactionRepository
                .findByWallet_User_UsernameOrderByCreatedAtDesc(username);
        return transactions.stream().map(walletTransactionMapper::toResponse).toList();
    }

    private BigDecimal updateBalance(TransactionType type, Wallet wallet, BigDecimal amount) {
        BigDecimal balance = wallet.getBalance() != null ? wallet.getBalance() : BigDecimal.ZERO;
        switch (type) {
            case DEPOSIT, TRANSFER_IN -> {
                balance = balance.add(amount);
                wallet.setBalance(balance);
            }
            case TRANSFER_OUT -> {
                if (balance.compareTo(amount) < 0) {
                    throw new InsufficientBalanceException("Số dư không đủ để thực hiện giao dịch");
                }
                balance = balance.subtract(amount);
                wallet.setBalance(balance);
            }
        }

        return balance;
    }
}
