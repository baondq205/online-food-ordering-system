package com.ndqb.foodordering.dto.response;

import com.ndqb.foodordering.enums.TransactionStatus;
import com.ndqb.foodordering.enums.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WalletTransactionResponse {
    private Long id;
    private BigDecimal amount;
    private BigDecimal balanceBefore;
    private BigDecimal balanceAfter;
    private LocalDateTime createdAt;
    private TransactionType type;
    private TransactionStatus status;
    private Long walletId;
}
