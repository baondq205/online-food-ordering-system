package com.ndqb.foodordering.dto.response;

import com.ndqb.foodordering.enums.PaymentPurpose;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentReturnResponse {
    private boolean isSuccess;
    private String message;
    private String txnRef;
    private BigDecimal amount;
    private PaymentPurpose purpose;
    private String bankCode;
    private String transactionNo;
    private String responseCode;
    private LocalDateTime paidAt;
}
