package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Voucher;

import java.math.BigDecimal;
import java.util.List;

public interface CustomerVoucherService {
    List<CustomerVoucherResponse> getVouchersByCustomerId(Long customerId);

    void updateVoucherHistory(Customer customer, Voucher voucher, BigDecimal discountAmount);

    CustomerVoucherResponse saveVoucher(Long customerId, Long voucherId);

    void deleteVoucher(Long customerId, Long voucherId);
}
