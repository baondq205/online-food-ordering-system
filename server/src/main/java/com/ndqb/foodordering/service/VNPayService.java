package com.ndqb.foodordering.service;

import jakarta.servlet.http.HttpServletRequest;

import java.math.BigDecimal;
import java.util.Map;

public interface VNPayService {
    String createVnPayPaymentUrl(String txnRef, BigDecimal amount, String bankCode,
                                 HttpServletRequest request);

    /**
     * Only keeps the existing invoice endpoint compatible while it is being migrated.
     * New flows must use the txnRef generated and stored in PaymentTransaction.
     */
    @Deprecated(forRemoval = true)
    default String createVnPayPaymentUrl(Long invoiceId, long amount, String bankCode,
                                         HttpServletRequest request) {
        return createVnPayPaymentUrl(
                "INVOICE" + invoiceId,
                BigDecimal.valueOf(amount),
                bankCode,
                request
        );
    }

    boolean verifyVnpaySignature(Map<String, String> params);
}
