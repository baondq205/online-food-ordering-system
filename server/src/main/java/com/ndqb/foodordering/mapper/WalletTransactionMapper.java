package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.WalletTransactionResponse;
import com.ndqb.foodordering.pojo.WalletTransaction;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface WalletTransactionMapper {
    @Mapping(target = "walletId", source = "wallet.id")
    WalletTransactionResponse toResponse(WalletTransaction walletTransaction);
}
