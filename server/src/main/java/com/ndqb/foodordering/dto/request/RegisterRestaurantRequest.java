package com.ndqb.foodordering.dto.request;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRestaurantRequest {
    private MerchantRequest owner;
    private String name;
    private String address;
    private BigDecimal latitude;
    private BigDecimal longitude;
}
