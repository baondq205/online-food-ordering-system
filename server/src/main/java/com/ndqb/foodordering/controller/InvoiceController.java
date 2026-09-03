package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.InvoiceResponse;
import com.ndqb.foodordering.service.InvoiceService;
import com.ndqb.foodordering.service.VNPayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
@CrossOrigin
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final VNPayService vnPayService;

    @PatchMapping("/{id}")
    public ApiResponse<InvoiceResponse> payInvoice(@PathVariable Long id) {
        return ApiResponse.success(invoiceService.payInvoice(id));
    }

    @PatchMapping("/{id}/change-method")
    public ApiResponse<InvoiceResponse> changeMethod(@PathVariable Long id,
                                                     @RequestParam String method) {
        return ApiResponse.success(invoiceService.changePaymentMethod(id, method));
    }

    @GetMapping("/vnpay/ipn")
    public ResponseEntity<?> vnpayIpn(@RequestParam Map<String, String> params) {
        try {
            String vnp_ResponseCode = params.get("vnp_ResponseCode");

            String orderInfo = params.get("vnp_OrderInfo");
            Long paymentId = Long.parseLong(orderInfo.replaceAll("[^0-9]", ""));

            Map<String, String> response = new HashMap<>();

            if (!vnPayService.verifyVnpaySignature(params)) {
                response.put("RspCode", "97");
                response.put("Message", "Invalid Checksum");
                return ResponseEntity.ok(response);
            }

            if ("00".equals(vnp_ResponseCode)) {
                invoiceService.payInvoice(paymentId);
                response.put("RspCode", "00");
                response.put("Message", "Confirm Success");
            } else {
                response.put("RspCode", "01");
                response.put("Message", "Payment Failed");
            }
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("RspCode", "99");
            response.put("Message", "Unknow error");
            return ResponseEntity.ok(response);
        }
}
}
