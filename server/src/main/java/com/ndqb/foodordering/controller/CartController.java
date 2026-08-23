package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.CartRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.service.CartService;
import com.ndqb.foodordering.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/carts")
@RequiredArgsConstructor
@CrossOrigin
public class CartController {
    private final CartService cartService;
    private final CustomerService customerService;

    @GetMapping
    public ApiResponse<List<CartResponse>> getCarts(Principal principal) {
        Customer customer = customerService.getCustomerByUserName(principal.getName());
        List<CartResponse> cartResponseList = cartService.getCartsByCustomer(customer);
        return ApiResponse.success("Tải giỏ hàng thành công", cartResponseList);
    }

    @PostMapping
    public ApiResponse<CartResponse> addToCart(Principal principal,
                                               @Valid @RequestBody CartRequest request) {
        return ApiResponse.success(
                "Thêm món vào giỏ thành công",
                cartService.addOrUpdateCart(
                        principal.getName(),
                        request.getRestaurantId(),
                        request.getDishId(),
                        request.getQuantity()
                )
        );
    }

    @PutMapping("/{id}")
    public ApiResponse<CartResponse> updateCart(Principal principal, @PathVariable Long id,
                                                @RequestParam Integer quantity,
                                                @RequestParam Long dishId) {
        return ApiResponse.success("Cập nhật giỏ hàng thành công",
                cartService.updateCart(principal.getName(), id, dishId, quantity));
    }

    @DeleteMapping("/{id}/items/{itemId}")
    public ResponseEntity<Void> deleteCartItem(@PathVariable Long id, @PathVariable Long itemId) {
        cartService.deleteCartItem(id, itemId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> clearCart(Principal principal, @PathVariable Long id) {
        cartService.deleteCart(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteAllCart(Principal principal) {
        cartService.deleteAllCart(principal.getName());
        return ResponseEntity.noContent().build();
    }
}
