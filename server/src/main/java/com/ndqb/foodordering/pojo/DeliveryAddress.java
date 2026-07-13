package com.ndqb.foodordering.pojo;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "delivery_address", schema = "public")
public class DeliveryAddress {
    @Id
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "street_address", nullable = false, length = 100)
    private String streetAddress;

    @Column(name = "district", nullable = false, length = 50)
    private String district;

    @Column(name = "city", nullable = false, length = 50)
    private String city;

    @Column(name = "phone_receiver", nullable = false, length = 10)
    private String phoneReceiver;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(name = "is_default")
    private Boolean isDefault;

    @Column(name = "latitude", precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(name = "longitude", precision = 10, scale = 7)
    private BigDecimal longitude;


}