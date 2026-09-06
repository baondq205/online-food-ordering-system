package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.VoucherRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.service.VoucherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    @GetMapping
    public ApiResponse<List<VoucherResponse>> list(
            @RequestParam(required = false) Long restaurantId) {
        return ApiResponse.success("Lấy danh sách voucher thành công",
                voucherService.getAllVouchers(restaurantId));
    }

    @GetMapping("/{id}")
    public ApiResponse<VoucherResponse> getById(@PathVariable Long id) {
        return ApiResponse.success("Lấy thông tin voucher thành công",
                voucherService.getVoucherResponseById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<VoucherResponse> create(@Valid @RequestBody VoucherRequest request) {
        return ApiResponse.created("Tạo voucher thành công",
                voucherService.createVoucher(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<VoucherResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody VoucherRequest request) {
        return ApiResponse.success("Cập nhật voucher thành công",
                voucherService.updateVoucher(id, request));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<VoucherResponse> toggleStatus(@PathVariable Long id) {
        return ApiResponse.success("Cập nhật trạng thái voucher thành công",
                voucherService.toggleStatus(id));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        voucherService.deleteVoucherById(id);
        return ApiResponse.success("Xóa voucher thành công", null);
    }
}
