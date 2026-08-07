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
    private Long orderId;
    private Long customerId;
    private Long shipperId;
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
                .filter(detail -> detail.getPrice() != null && detail.getQuantity() != null)
                .map(detail -> detail.getPrice().multiply(BigDecimal.valueOf(detail.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return total.toPlainString();
    }
}
