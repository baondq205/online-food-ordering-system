package com.ndqb.foodordering.service;

import com.ndqb.foodordering.pojo.Restaurant;

import java.math.BigDecimal;

public interface OrderableItem {
    Long getId();
    String getName();
    BigDecimal getPrice();
}
