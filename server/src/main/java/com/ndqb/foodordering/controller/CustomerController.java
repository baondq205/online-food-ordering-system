package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.FavoriteDishService;
import com.ndqb.foodordering.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {
    private final FavoriteDishService favoriteDishService;
    private final VoucherService voucherService;

    @GetMapping("/{id}/favorite-dishes")
    public ApiResponse<List<FavoriteDishResponse>> listFavoriteDish(@PathVariable Long id) {
        return ApiResponse.success("Tải danh sách món yêu thích thành công",
                favoriteDishService.getFavoriteDishesByCustomerId(id));
    }

    @PostMapping("/{id}/vouchers/{voucherId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CustomerVoucherResponse> saveVoucher(@PathVariable Long id, @PathVariable Long voucherId) {
        return ApiResponse.created("Lưu voucher thành công",
                voucherService.saveVoucher(id, voucherId));
    }

}
