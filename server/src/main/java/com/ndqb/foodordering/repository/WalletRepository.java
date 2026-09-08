package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Wallet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WalletRepository extends JpaRepository<Wallet, Long> {
    Optional<Wallet> findWalletByUser_Username(String username);
    Optional<Wallet> findWalletByUser_Id(Long userId);
}
