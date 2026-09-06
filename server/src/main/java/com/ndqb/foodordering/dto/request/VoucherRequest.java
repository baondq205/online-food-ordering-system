package com.ndqb.foodordering.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class VoucherRequest {
    @NotBlank(message = "Tiêu đề voucher không được để trống")
    @Size(max = 255, message = "Tiêu đề voucher không được vượt quá 255 ký tự")
    private String title;

    @NotNull(message = "Giá trị giảm giá không được để trống")
    @DecimalMin(value = "0.01", message = "Giá trị giảm giá phải lớn hơn 0")
    private BigDecimal discountValue;

    @DecimalMin(value = "0.00", message = "Số tiền giảm tối đa không được âm")
    private BigDecimal maxDiscountAmount;

    @DecimalMin(value = "0.00", message = "Giá trị đơn hàng tối thiểu không được âm")
    private BigDecimal minOrderAmount;

    @NotNull(message = "Số lượt sử dụng không được để trống")
    @Min(value = 1, message = "Số lượt sử dụng tối thiểu là 1")
    private Integer usageLimit;

    @NotBlank(message = "Mã code không được để trống và có khoảng trắng")
    @Size(min = 3, max = 50, message = "Mã code phải từ 3 đến 50 ký tự")
    @Pattern(regexp = "^\\S+$", message = "Mã code không được chứa khoảng trắng")
    private String code;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDateTime startDate;

    @NotNull(message = "Ngày kết thúc không được để trống")
    @Future(message = "Ngày kết thúc phải ở tương lai")
    private LocalDateTime endDate;

    @NotBlank(message = "Loại giảm giá không được để trống")
    private String discountType;

    private Long restaurantId;

    private String status;

    @AssertTrue(message = "Ngày kết thúc phải sau ngày bắt đầu")
    public boolean isEndDateAfterStartDate() {
        if (startDate == null || endDate == null) {
            return true;
        }
        return endDate.isAfter(startDate);
    }


    @AssertTrue(message = "Giá trị giảm giá theo phần trăm phải nằm trong khoảng từ 0.01 đến 100")
    public boolean isValidPercentage() {
        if ("PERCENTAGE".equalsIgnoreCase(discountType) && discountValue != null) {
            return discountValue.compareTo(BigDecimal.valueOf(100)) <= 0;
        }
        return true;
    }
}
