package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.VoucherRequest;
import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.pojo.Voucher;

import java.math.BigDecimal;
import java.util.List;

public interface VoucherService {
    VoucherResponse createVoucher(VoucherRequest request);
    List<VoucherResponse> findVoucherByRestaurantId(Long restaurantId);
    CustomerVoucherResponse saveVoucher(Long customerId, Long voucherId);
    Voucher getVoucherById(Long id);
    BigDecimal applyVoucher(Long voucherId, BigDecimal amount);
}
