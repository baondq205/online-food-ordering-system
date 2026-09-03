package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.VoucherRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<VoucherResponse> create(@RequestBody VoucherRequest request){
        return ApiResponse.created("Tạo voucher thành công",
                voucherService.createVoucher(request));
    }
}
