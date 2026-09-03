package com.ndqb.foodordering.service;

import jakarta.servlet.http.HttpServletRequest;

import java.util.Map;

public interface VNPayService {
    String createVnPayPaymentUrl(Long billId, long amount, String bankCode, HttpServletRequest request);
    boolean verifyVnpaySignature(Map<String, String> params);
}
