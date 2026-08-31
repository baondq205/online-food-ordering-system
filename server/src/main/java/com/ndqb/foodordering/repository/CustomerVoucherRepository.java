package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.CustomerVoucher;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerVoucherRepository extends JpaRepository<CustomerVoucher, Long> {
}
