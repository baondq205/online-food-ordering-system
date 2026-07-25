package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.MerchantResponse;
import com.ndqb.foodordering.pojo.Merchant;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.stereotype.Component;

@Mapper(componentModel = "spring")
public interface MerchantMapper {
    @Mapping(source = "user.fullName", target = "merchantName")
    MerchantResponse toResponse(Merchant merchant);
}
