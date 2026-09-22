package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.CartRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.service.CartService;
import com.ndqb.foodordering.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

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
    public ApiResponse<CartResponse> addToCart(
            Principal principal,
            @Valid @RequestBody CartRequest request
    ) {
        return ApiResponse.success(
                "Thêm sản phẩm vào giỏ thành công",
                cartService.addOrUpdateCart(
                        principal.getName(),
                        request.getRestaurantId(),
                        request.getItemType(),
                        request.getItemId(),
                        request.getQuantity()
                )
        );
    }

    @PutMapping("/{id}")
    public ApiResponse<CartResponse> updateCart(
            Principal principal,
            @PathVariable Long id,
            @RequestParam Integer quantity,
            @RequestParam(required = false) Long itemId,
            @RequestParam(required = false) Long dishId,
            @RequestParam(defaultValue = "DISH") ItemType itemType
    ) {
        Long resolvedItemId = itemId != null ? itemId : dishId;
        if (resolvedItemId == null) {
            throw new IllegalArgumentException("Item id must not be null");
        }

        return ApiResponse.success(
                "Cập nhật giỏ hàng thành công",
                cartService.updateCart(principal.getName(), id, itemType, resolvedItemId, quantity)
        );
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
