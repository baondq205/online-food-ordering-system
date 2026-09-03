package com.ndqb.foodordering.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CustomerVoucherId implements Serializable {
    private Long customer;
    private Long voucher;
}
