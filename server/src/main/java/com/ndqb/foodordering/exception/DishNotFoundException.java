package com.ndqb.foodordering.exception;

public class DishNotFoundException extends ResourceNotFoundException {
    public DishNotFoundException(String message) {
        super(message);
    }
}
