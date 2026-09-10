package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.WalletResponse;
import com.ndqb.foodordering.dto.response.WalletTransactionResponse;
import com.ndqb.foodordering.enums.TransactionType;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.WalletMapper;
import com.ndqb.foodordering.pojo.Invoice;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.pojo.Wallet;
import com.ndqb.foodordering.repository.WalletRepository;
import com.ndqb.foodordering.service.InvoiceService;
import com.ndqb.foodordering.service.WalletService;
import com.ndqb.foodordering.service.WalletTransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ndqb.foodordering.repository.UserRepository;
import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class WalletServiceImpl implements WalletService {

    private final WalletRepository walletRepository;
    private final WalletMapper walletMapper;
    private final UserRepository userRepository;
    private final WalletTransactionService walletTransactionService;
    private final InvoiceService invoiceService;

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
        Wallet wallet = getWalletByName(username);
        return walletMapper.toResponse(wallet);
    }

    @Override
    @Transactional
    public Wallet getWalletById(Long id) {
        return walletRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ví không tồn tại"));
    }

    @Override
    @Transactional
    public Wallet getWalletByName(String username) {
        return walletRepository.findWalletByUser_Username(username)
                .orElseGet(() -> {
                    User user = userRepository.findByUsername(username)
                            .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
                    Wallet wallet = new Wallet();
                    wallet.setUser(user);
                    wallet.setBalance(BigDecimal.ZERO);
                    return walletRepository.save(wallet);
                });
    }

    @Override
    @Transactional
    public Wallet getWalletByUserId(Long userId) {
        return walletRepository.findWalletByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Ví không tồn tại"));
    }

    @Override
    @Transactional
    public WalletResponse payInvoice(String username, Long invoiceId) {
        Wallet wallet = getWalletByName(username);
        Invoice invoice = invoiceService.getInvoiceById(invoiceId);
        WalletTransactionResponse response = walletTransactionService.
                createWalletTransaction(wallet.getId(),invoice.getAmount(), TransactionType.TRANSFER_OUT);

        invoiceService.payInvoice(invoice.getId());
        return walletMapper.toResponse(wallet);
    }

    @Override
    @Transactional
    public WalletResponse updateBalance(Long userId, BigDecimal amount, TransactionType transactionType) {
        Wallet wallet = getWalletByUserId(userId);
        walletTransactionService.createWalletTransaction(wallet.getId(), amount, transactionType);
        return walletMapper.toResponse(wallet);
    }


}
