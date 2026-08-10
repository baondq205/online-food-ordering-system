package com.ndqb.foodordering.exception;

public class CartItemNotFound extends ResourceNotFoundException {
    public CartItemNotFound(String message) {
        super(message);
    }
}
