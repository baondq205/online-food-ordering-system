package com.ndqb.foodordering.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class WalletTopUpRequest {
    @NotNull
    @DecimalMin(value = "10000")
    private BigDecimal amount;
    private String bankCode;
}
