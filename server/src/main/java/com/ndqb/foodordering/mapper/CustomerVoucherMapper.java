package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.pojo.CustomerVoucher;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", uses = {VoucherMapper.class})
public interface CustomerVoucherMapper {
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customerId", source = "customer.id")
    CustomerVoucherResponse toResponse(CustomerVoucher customerVoucher);
}

