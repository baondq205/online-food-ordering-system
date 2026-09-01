package com.ndqb.foodordering.exception;

public class VoucherHasBeenUsedException extends RuntimeException {
    public VoucherHasBeenUsedException(String message) {
        super(message);
    }
}
