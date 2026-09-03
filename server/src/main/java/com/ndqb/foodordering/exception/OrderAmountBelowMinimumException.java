package com.ndqb.foodordering.exception;

public class OrderAmountBelowMinimumException extends RuntimeException {
    public OrderAmountBelowMinimumException(String message) {
        super(message);
    }
}
