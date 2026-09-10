package com.ndqb.foodordering.exception;

public class DeliveryDistanceNotSupportedException extends RuntimeException {
    public DeliveryDistanceNotSupportedException(String message) {
        super(message);
    }
}
