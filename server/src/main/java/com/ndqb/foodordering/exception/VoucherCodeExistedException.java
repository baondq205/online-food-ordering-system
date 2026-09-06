package com.ndqb.foodordering.exception;

public class VoucherCodeExistedException extends RuntimeException {
    public VoucherCodeExistedException(String message) {
        super(message);
    }
}
