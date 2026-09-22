package com.ndqb.foodordering.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ComboRequest {
    @NotNull(message = "Nhà hàng không được để trống")
    private Long restaurantId;

    @NotBlank(message = "Tên combo không được để trống")
    @Size(max = 200, message = "Tên combo không được vượt quá 200 ký tự")
    private String name;

    @NotNull(message = "Giá combo không được để trống")
    @DecimalMin(value = "0.01", message = "Giá combo phải lớn hơn 0")
    private BigDecimal price;

    @Valid
    @NotNull(message = "Danh sách món không được để trống")
    @Size(min = 2, message = "Combo phải có ít nhất 2 món")
    private List<ComboItemRequest> items;
}
