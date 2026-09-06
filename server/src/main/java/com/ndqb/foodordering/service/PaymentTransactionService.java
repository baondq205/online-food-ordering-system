package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.VnPayUrlResponse;
import jakarta.servlet.http.HttpServletRequest;

import java.math.BigDecimal;
import java.util.Map;

public interface PaymentTransactionService {
    VnPayUrlResponse createInvoicPayment(Long invoiceId, String username, String bankCode, HttpServletRequest request);
    VnPayUrlResponse createWalletTopUp(String username, BigDecimal amount, String bankCode, HttpServletRequest request);
    Map<String, String> processVnpayIpn(Map<String, String> params);
    com.ndqb.foodordering.dto.response.PaymentReturnResponse processPaymentReturn(Map<String, String> params);
}
