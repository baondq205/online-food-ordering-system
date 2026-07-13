package com.ndqb.foodordering.pojo;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.OffsetTime;

@Getter
@Setter
@Entity
@Table(name = "wallet_transaction", schema = "public")
public class WalletTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "wallet_id", nullable = false)
    private Wallet wallet;

    @Column(name = "type", columnDefinition = "transaction_type not null")
    private Object type;

    @Column(name = "created_at", nullable = false)
    private OffsetTime createdAt;

    @Column(name = "status", columnDefinition = "transaction_status not null")
    private Object status;

    @Column(name = "amount", nullable = false, precision = 15)
    private BigDecimal amount;

    @Column(name = "balance_before", nullable = false, precision = 15)
    private BigDecimal balanceBefore;

    @Column(name = "balance_after", nullable = false, precision = 15)
    private BigDecimal balance;

}