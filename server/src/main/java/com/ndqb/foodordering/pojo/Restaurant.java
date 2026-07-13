package com.ndqb.foodordering.pojo;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.util.LinkedHashSet;
import java.util.Set;

@Getter
@Setter
@Entity
@Table(name = "restaurant", schema = "public")
public class Restaurant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "name", nullable = false, length = Integer.MAX_VALUE)
    private String name;

    @Column(name = "street", nullable = false, length = Integer.MAX_VALUE)
    private String street;

    @Column(name = "district", nullable = false, length = Integer.MAX_VALUE)
    private String district;

    @Column(name = "city", nullable = false, length = Integer.MAX_VALUE)
    private String city;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private Merchant owner;

    @ColumnDefault("'pending'")
    @Column(name = "approval_status", columnDefinition = "approval_state not null")
    private Object approvalStatus;

    @OneToMany(mappedBy = "restaurant")
    private Set<MenuCategory> menuCategories = new LinkedHashSet<>();


}