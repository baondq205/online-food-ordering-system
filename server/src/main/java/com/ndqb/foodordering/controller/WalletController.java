package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.WalletResponse;
import com.ndqb.foodordering.pojo.Wallet;
import com.ndqb.foodordering.service.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/wallets")
@RequiredArgsConstructor
@CrossOrigin
public class WalletController {

    private final WalletService walletService;

    @GetMapping
    public ApiResponse<WalletResponse> get(Principal principal) {
        return ApiResponse.success("Tải ví thành công",
                walletService.getWalletByUserName(principal.getName()));
    }
}
