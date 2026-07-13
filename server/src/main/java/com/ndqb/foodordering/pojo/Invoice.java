package com.ndqb.foodordering.pojo;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.time.OffsetTime;

@Getter
@Setter
@Entity
@Table(name = "invoice", schema = "public")
public class Invoice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "total_amount", precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "paid_at")
    private OffsetTime paidAt;

    @Column(name = "created_at", nullable = false)
    private OffsetTime createdAt;

    @Column(name = "payment_method", columnDefinition = "payment_method")
    private Object paymentMethod;

    @ColumnDefault("'UNPAID'")
    @Column(name = "payment_status", columnDefinition = "payment_status not null")
    private Object paymentStatus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;


}