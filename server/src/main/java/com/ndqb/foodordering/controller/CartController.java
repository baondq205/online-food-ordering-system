package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.CartItemRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/secure/cart")
@RequiredArgsConstructor
public class CartController {
    private final CartService cartService;

    @PostMapping("/items")
    public ApiResponse<CartResponse> addToCart(
            Authentication authentication,
            @Valid @RequestBody CartItemRequest request
    ) {
        return ApiResponse.success(
                "Thêm món vào giỏ thành công",
                cartService.addToCart(
                        authentication.getName(),
                        request.getDishId(),
                        request.getQuantity()
                )
        );
    }

    @GetMapping
    public ApiResponse<CartResponse> getCart(
            Authentication authentication
    ) {
        return ApiResponse.success(
                cartService.getCart(authentication.getName())
        );
    }
}
