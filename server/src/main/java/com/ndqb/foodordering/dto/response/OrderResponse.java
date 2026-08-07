package com.ndqb.foodordering.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.ndqb.foodordering.enums.OrderStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor 
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private String customerName;
    private String shipperName;
    @JsonFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime orderedAt;
    @JsonFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime deliveredAt;
    private String note;
    private BigDecimal deliveryFee;
    private OrderStatus orderStatus;
    private List<OrderDetailResponse> orderDetails;

 
    public String getOrderFee() {
        if (orderDetails == null) {
            return BigDecimal.ZERO.toPlainString();
        }

        BigDecimal total = orderDetails.stream()
                .map(OrderDetailResponse::getPrice)
                .filter(java.util.Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return total.toPlainString();
    }
}
