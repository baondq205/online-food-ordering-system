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
@RequestMapping("/api/carts")
@RequiredArgsConstructor
@CrossOrigin
public class CartController {
    private final CartService cartService;

    @PostMapping("/items")
    public ApiResponse<CartResponse> addToCart(Principal principal, @Valid @RequestBody CartItemRequest request) {
        return ApiResponse.success(
                "Thêm món vào giỏ thành công",
                cartService.addToCart(
                        principal.getName(),
                        request.getDishId(),
                        request.getQuantity()
                )
        );
    }

    @DeleteMapping("/items/{dishId}")
    public ResponseEntity<Void> removeItemFromCart(Principal principal, @PathVariable Long dishId) {
        cartService.removeItem(principal.getName(),dishId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/items")
    public ResponseEntity<Void> clearCart(Principal principal) {
        cartService.clearAllCart(principal.getName());
        return ResponseEntity.noContent().build();
    }

}
