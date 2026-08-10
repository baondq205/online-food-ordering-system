package com.ndqb.foodordering.exception;

public class OrderNotCompleteException extends RuntimeException {
    public OrderNotCompleteException(String message) {
        super(message);
    }

}
