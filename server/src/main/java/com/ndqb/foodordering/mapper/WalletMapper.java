package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.WalletResponse;
import com.ndqb.foodordering.pojo.Wallet;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface WalletMapper {
    @Mapping(source = "user.fullName", target = "fullName")
    WalletResponse toResponse(Wallet wallet);
}
