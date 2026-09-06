package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.config.VNPayConfig;
import com.ndqb.foodordering.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class VNPayServiceImpl implements VNPayService {

    @Value("${vnpay.tmnCode}")
    private String vnpTmnCode;

    @Value("${vnpay.hashSecret}")
    private String vnpHashSecret;

    @Value("${vnpay.payUrl}")
    private String vnpPayUrl;

    @Value("${vnpay.returnUrl}")
    private String vnpReturnUrl;


    @Override
    public String createVnPayPaymentUrl(String txnRef, BigDecimal amount, String bankCode, HttpServletRequest request) {
        if (txnRef == null || !txnRef.matches("[A-Za-z0-9_-]{1,64}")) {
            throw new IllegalArgumentException("txnRef must contain 1-64 alphanumeric characters, '_' or '-'");
        }
        if (amount == null || amount.signum() <= 0 || amount.stripTrailingZeros().scale() > 0) {
            throw new IllegalArgumentException("Số tiền thanh toán phải là số VND nguyên và lớn hơn 0");
        }

        long vnpAmount = Math.multiplyExact(amount.longValueExact(), 100L);

        String clientIp = VNPayConfig.getIpAddress(request);
        if (clientIp != null && clientIp.contains(",")) {
            clientIp = clientIp.split(",")[0].trim();
        }
        if ("0:0:0:0:0:0:0:1".equals(clientIp) || "::1".equals(clientIp)) {
            clientIp = "127.0.0.1";
        }

        Map<String, String> params = new TreeMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", vnpTmnCode);
        params.put("vnp_Amount", String.valueOf(vnpAmount));
        params.put("vnp_CurrCode", "VND");

        if (bankCode != null && !bankCode.isBlank()) {
            params.put("vnp_BankCode", bankCode.trim());
        }

        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", "Thanh toan giao dich " + txnRef);
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", vnpReturnUrl);
        params.put("vnp_IpAddr", clientIp);

        ZonedDateTime now = ZonedDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
        params.put("vnp_CreateDate", formatter.format(now));
        params.put("vnp_ExpireDate", formatter.format(now.plusMinutes(15)));

        String query = buildQuery(params);
        String secureHash = VNPayConfig.hmacSHA512(vnpHashSecret, query);

        return vnpPayUrl.trim() + "?" + query + "&vnp_SecureHash=" + secureHash;
    }

    private String buildQuery(Map<String, String> params) {
        return params.entrySet().stream()
                .filter(entry -> entry.getValue() != null && !entry.getValue().isBlank())
                .map(entry -> URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8)
                        + "="
                        + URLEncoder.encode(entry.getValue(), StandardCharsets.UTF_8))
                .reduce((left, right) -> left + "&" + right)
                .orElse("");
    }

    @Override
    public boolean verifyVnpaySignature(Map<String, String> params) {
        try {
            String vnp_SecureHash = params.get("vnp_SecureHash");
            if (vnp_SecureHash == null) {
                return false;
            }

            List<String> fieldNames = new ArrayList<>(params.keySet());
            Collections.sort(fieldNames);

            StringBuilder hashData = new StringBuilder();

            for (String fieldName : fieldNames) {
                String fieldValue = params.get(fieldName);
                if ((fieldValue != null) && (!fieldValue.isEmpty())) {
                    if ("vnp_SecureHash".equals(fieldName) || "vnp_SecureHashType".equals(fieldName)) {
                        continue;
                    }
                    String encodedKey = URLEncoder.encode(fieldName, StandardCharsets.UTF_8);
                    String encodedValue = URLEncoder.encode(fieldValue, StandardCharsets.UTF_8);

                    hashData.append(encodedKey).append('=').append(encodedValue).append('&');
                }
            }
            if (!hashData.isEmpty()) {
                hashData.setLength(hashData.length() - 1);
            }
            String secureHash = VNPayConfig.hmacSHA512(vnpHashSecret, hashData.toString());
            return secureHash.equalsIgnoreCase(vnp_SecureHash);
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
}
