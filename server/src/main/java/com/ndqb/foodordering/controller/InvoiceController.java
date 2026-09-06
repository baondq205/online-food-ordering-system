package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.InvoiceResponse;
import com.ndqb.foodordering.service.InvoiceService;
import com.ndqb.foodordering.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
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

    @PatchMapping("/{id}/change-method")
    public ApiResponse<InvoiceResponse> changeMethod(@PathVariable Long id,
                                                     @RequestParam String method) {
        return ApiResponse.success(invoiceService.changePaymentMethod(id, method));
    }

}
