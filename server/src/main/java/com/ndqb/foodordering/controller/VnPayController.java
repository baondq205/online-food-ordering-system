package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.WalletTopUpRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.VnPayUrlResponse;
import com.ndqb.foodordering.service.PaymentTransactionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/payments/vnpay")
@CrossOrigin
@RequiredArgsConstructor
public class VnPayController {
    private final PaymentTransactionService paymentTransactionService;

    @PostMapping("invoices/{invoiceId}")
    public ApiResponse<VnPayUrlResponse> createInvoicePayment(@PathVariable Long invoiceId,
                                                              @RequestParam(required = false) String bankCode,
                                                              Principal principal,
                                                              HttpServletRequest request) {
        VnPayUrlResponse response = paymentTransactionService.createInvoicPayment(
                invoiceId, principal.getName(), bankCode, request);

        return ApiResponse.success(response);
    }

    @PostMapping("/wallet-topups")
    public ApiResponse<VnPayUrlResponse> createWalletTopups(
            @Valid @RequestBody WalletTopUpRequest body,
            Principal principal,
            HttpServletRequest request
            ) {
        VnPayUrlResponse response = paymentTransactionService.createWalletTopUp(
                principal.getName(), body.getAmount(), body.getBankCode(), request);

        return ApiResponse.success(response);
    }

    @GetMapping("/ipn")
    public ResponseEntity<Map<String, String>> vnpayIpn(@RequestParam Map<String, String> params) {
        return ResponseEntity.ok(paymentTransactionService.processVnpayIpn(params));
    }

    @GetMapping("/payment-return")
    public ApiResponse<com.ndqb.foodordering.dto.response.PaymentReturnResponse> paymentReturn(
            @RequestParam Map<String, String> params) {
        return ApiResponse.success(paymentTransactionService.processPaymentReturn(params));
    }
}
