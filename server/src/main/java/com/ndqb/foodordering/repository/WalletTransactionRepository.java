package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.WalletTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, Long> {
}
