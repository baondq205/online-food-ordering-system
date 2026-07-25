package com.ndqb.foodordering.dto.request;

import com.ndqb.foodordering.pojo.Merchant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class RestaurantRequest {
    private MerchantRequest owner;
    private String name;
    private String street;
    private String district;
    private String city;

}
