package com.ndqb.foodordering.pojo;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetTime;
import java.util.LinkedHashSet;
import java.util.Set;

@Getter
@Setter
@Entity
@Table(name = "\"order\"", schema = "public")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "ordered_at", nullable = false)
    private OffsetTime orderedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(name = "shipper_id")
    private Integer shipperId;

    @Column(name = "note")
    private String note;

    @OneToMany(mappedBy = "order")
    private Set<FoodReview> foodReviews = new LinkedHashSet<>();

    @OneToMany(mappedBy = "order")
    private Set<Invoice> invoices = new LinkedHashSet<>();

    @OneToMany(mappedBy = "order")
    private Set<OrderDetail> orderDetails = new LinkedHashSet<>();

    @OneToMany(mappedBy = "order")
    private Set<ShipperRating> shipperRatings = new LinkedHashSet<>();


}