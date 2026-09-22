package com.ndqb.foodordering.pojo;

import com.ndqb.foodordering.service.OrderableItem;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "dish")
@SQLDelete(sql = "UPDATE dish SET is_deleted = true WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Dish implements OrderableItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "description", length = Integer.MAX_VALUE)
    private String description;

    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "image_url", length = Integer.MAX_VALUE)
    private String imageUrl;

    @ColumnDefault("true")
    @Column(name = "is_available")
    private Boolean isAvailable = true;

    @ColumnDefault("false")
    @Column(name = "is_discount")
    private Boolean isDiscount = false;

    @ColumnDefault("0")
    @Column(name = "discount_amount", precision = 10, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @ColumnDefault("0")
    @Column(name = "quantity_sold")
    private Long quantitySold = 0L;

    @ColumnDefault("CURRENT_TIMESTAMP")
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JoinColumn(name = "category_id")
    private MenuCategory category;

    @OneToMany(mappedBy = "dish", fetch = FetchType.LAZY)
    private List<OrderDetail> orderDetails = new ArrayList<>();
}