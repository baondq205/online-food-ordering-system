package com.ndqb.foodordering.exception;

public class VoucherUsageLimitExceededException extends RuntimeException {
    public VoucherUsageLimitExceededException(String message) {
        super(message);
    }
}
