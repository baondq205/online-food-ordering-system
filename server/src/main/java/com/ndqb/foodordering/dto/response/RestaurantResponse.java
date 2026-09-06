package com.ndqb.foodordering.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.ndqb.foodordering.enums.ApprovalStatus;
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
    private String address;
    private String ownerName;
    private ApprovalStatus approvalStatus;
    private String imageUrl;
    private Boolean isOpen;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private LocalDateTime createdAt;
}
