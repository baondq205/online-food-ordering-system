package com.ndqb.foodordering.dto.response;

import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.enums.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.cglib.core.Local;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceResponse {
    private Long id;
    private BigDecimal amount;
    private LocalDateTime createdAt;
    private PaymentMethod paymentMethod;
    private LocalDateTime paidAt;
    private PaymentStatus paymentStatus;
    private Long orderId;
}
