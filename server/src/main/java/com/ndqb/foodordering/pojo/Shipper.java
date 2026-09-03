package com.ndqb.foodordering.pojo;

import java.util.List;

import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.enums.ShipperStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
@Entity
@Table(name = "shipper")
public class Shipper {
    @Id
    @Column(name = "id", nullable = false)
    private Long id;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id", nullable = false)
    private User user;

    @Column(name = "cccd", length = 12)
    private String cccd;

    @Column(name = "street", length = Integer.MAX_VALUE)
    private String street;

    @Column(name = "district", length = 50)
    private String district;

    @Column(name = "city", length = 50)
    private String city;

    @NotNull
    @Column(name = "\"plateNumber\"", nullable = false, length = Integer.MAX_VALUE)
    private String plateNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", columnDefinition = "shipper_status")
    private ShipperStatus status;

    @OneToMany(mappedBy = "shipper", fetch = FetchType.LAZY)
    private List<Order> orders;

}