package com.ndqb.foodordering.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ShipperRequest {
    private String plateNumber;
    private String cccd;
    private String address;
}