package com.ndqb.foodordering.exception;

public class CustomerNotFoundException extends ResourceNotFoundException {
    public  CustomerNotFoundException (String message) {
        super(message);
    }
}
