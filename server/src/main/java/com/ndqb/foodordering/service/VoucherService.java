package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.VoucherRequest;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.Voucher;

import java.math.BigDecimal;
import java.util.List;

public interface VoucherService {
    VoucherResponse createVoucher(VoucherRequest request);

    List<VoucherResponse> getAllVouchers(Long restaurantId);

    VoucherResponse getVoucherResponseById(Long id);

    VoucherResponse updateVoucher(Long id, VoucherRequest request);

    VoucherResponse toggleStatus(Long id);

    List<VoucherResponse> findVoucherByRestaurantId(Long restaurantId);

    Voucher getVoucherById(Long id);

    BigDecimal applyVoucher(Order order, Voucher voucher, BigDecimal orderFee);

    void deleteVoucherById(Long id);
}
