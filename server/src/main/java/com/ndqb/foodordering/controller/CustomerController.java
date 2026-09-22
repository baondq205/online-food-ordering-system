package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.service.CustomerVoucherService;
import com.ndqb.foodordering.service.FavoriteDishService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {
    private final FavoriteDishService favoriteDishService;
    private final CustomerVoucherService customerVoucherService;

    @GetMapping("/{id}/vouchers")
    public ApiResponse<List<CustomerVoucherResponse>> listVouchers(@PathVariable Long id) {
        return ApiResponse.success("Tải danh sách voucher thành công",
                customerVoucherService.getVouchersByCustomerId(id));
    }

    @GetMapping("/{id}/favorite-dishes")
    public ApiResponse<List<FavoriteDishResponse>> listFavoriteDish(@PathVariable Long id) {
        return ApiResponse.success("Tải danh sách món yêu thích thành công",
                favoriteDishService.getFavoriteDishesByCustomerId(id));
    }

    @PostMapping("/{id}/vouchers/{voucherId}")
    @ResponseStatus(HttpStatus.CREATED)

    public ApiResponse<CustomerVoucherResponse> saveVoucher(@PathVariable Long id,
                                                            @PathVariable Long voucherId) {
        return ApiResponse.created("Lưu voucher thành công",
                customerVoucherService.saveVoucher(id, voucherId));
    }

    @DeleteMapping("/{id}/vouchers/{voucherId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ApiResponse<Void> deleteVoucher(@PathVariable Long id,
                                           @PathVariable Long voucherId) {
        customerVoucherService.deleteVoucher(id, voucherId);
        return ApiResponse.success(null);
    }
}
