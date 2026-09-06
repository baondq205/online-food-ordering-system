package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.InvoiceResponse;
import com.ndqb.foodordering.pojo.Invoice;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface InvoiceMapper {
    @Mapping(target = "orderId", source = "order.id")
    InvoiceResponse toResponse(Invoice invoice);
}
