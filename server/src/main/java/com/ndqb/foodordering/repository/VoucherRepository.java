package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    List<Voucher> findByRestaurantId(Long restaurantId);
    boolean existsByCode(String code);
}
