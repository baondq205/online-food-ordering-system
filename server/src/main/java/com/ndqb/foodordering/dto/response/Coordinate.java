package com.ndqb.foodordering.dto.response;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Coordinate {
     @NotNull(message = "Vĩ độ không được để trống")
    @DecimalMin(
            value = "-90.0",
            message = "Vĩ độ phải lớn hơn hoặc bằng -90"
    )
    @DecimalMax(
            value = "90.0",
            message = "Vĩ độ phải nhỏ hơn hoặc bằng 90"
    )
    private Double latitude;
    @NotNull(message = "Kinh độ không được để trống")
    @DecimalMin(
            value = "-180.0",
            message = "Kinh độ phải lớn hơn hoặc bằng -180"
    )
    @DecimalMax(
            value = "180.0",
            message = "Kinh độ phải nhỏ hơn hoặc bằng 180"
    )
    private Double longitude;
    
}
