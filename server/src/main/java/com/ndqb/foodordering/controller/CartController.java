package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.CartItemRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@CrossOrigin
public class CartController {
    private final CartService cartService;

    @PostMapping
    public ApiResponse<CartResponse> addToCart(Principal principal, @Valid @RequestBody CartItemRequest request) {
        System.out.println(principal.getName());
        return ApiResponse.success(
                "Thêm món vào giỏ thành công",
                cartService.addToCart(
                        principal.getName(),
                        request.getDishId(),
                        request.getQuantity()
                )
        );
    }

    @DeleteMapping("/{dishId}")
    public ResponseEntity<Void> removeItemFromCart(Principal principal,
                                             @PathVariable("dishId") Long dishId) {
        cartService.removeItem(principal.getName(),dishId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(Principal principal) {
        cartService.clearAllCart(principal.getName());
        return ResponseEntity.noContent().build();
    }

}
