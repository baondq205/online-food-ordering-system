package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.WalletTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, Long> {
    List<WalletTransaction> findByWallet_User_UsernameOrderByCreatedAtDesc(String username);
    List<WalletTransaction> findByWalletIdOrderByCreatedAtDesc(Long walletId);
}
