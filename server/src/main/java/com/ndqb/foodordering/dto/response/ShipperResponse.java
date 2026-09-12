package com.ndqb.foodordering.dto.response;

import com.ndqb.foodordering.enums.ShipperStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ShipperResponse {
    private Long id;
    private String plateNumber;
    private String cccd;
    private ShipperStatus status;
    private Boolean isActive;
    private UserResponse user;
    private Double averageRating;
}
