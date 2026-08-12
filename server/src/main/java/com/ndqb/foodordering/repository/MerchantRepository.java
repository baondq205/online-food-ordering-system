package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Merchant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MerchantRepository extends JpaRepository<Merchant, Long> {
}
