package com.ndqb.foodordering.exception;

public class CustomerNotHaveVoucherException extends RuntimeException {
    public CustomerNotHaveVoucherException(String message) {
        super(message);
    }
}
