package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.dto.request.CustomerVoucherId;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.CustomerVoucher;
import com.ndqb.foodordering.pojo.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface CustomerVoucherRepository extends JpaRepository<CustomerVoucher, CustomerVoucherId> {
    List<CustomerVoucher> findByCustomerIdOrderBySavedAtDesc(Long customerId);
    Optional<CustomerVoucher> findByCustomerAndVoucher(Customer customer, Voucher voucher);
    boolean existsByCustomerAndVoucher(Customer customer, Voucher voucher);
    void deleteByCustomerAndVoucher(Customer customer, Voucher voucher);
    void deleteByVoucher(Voucher voucher);
}
