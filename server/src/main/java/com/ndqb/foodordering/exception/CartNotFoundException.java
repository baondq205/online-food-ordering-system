package com.ndqb.foodordering.exception;

public class CartNotFoundException extends ResourceNotFoundException {
    public CartNotFoundException (String message) {
        super(message);
    }
}
