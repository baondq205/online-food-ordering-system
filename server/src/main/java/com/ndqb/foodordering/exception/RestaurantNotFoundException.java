package com.ndqb.foodordering.exception;

public class RestaurantNotFoundException extends ResourceNotFoundException {
    public RestaurantNotFoundException(String message){
        super(message);
    }
}
