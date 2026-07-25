package com.ndqb.foodordering.dto.response;

import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.pojo.Merchant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class RestaurantResponse {
    private Integer id;
    private String name;
    private String street;
    private String district;
    private String city;
    private Merchant owner;
    private ApprovalStatus approvalStatus;
}
