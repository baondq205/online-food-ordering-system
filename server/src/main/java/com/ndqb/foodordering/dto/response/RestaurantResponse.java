package com.ndqb.foodordering.dto.response;

import java.time.LocalDateTime;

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
    private Long id;
    private String name;
    private String street;
    private String district;
    private String city;
    private String ownerName;
    private ApprovalStatus approvalStatus;
    private Boolean isOpen;
    private LocalDateTime createdAt;
}
