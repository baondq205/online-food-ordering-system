package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.WalletTransactionResponse;
import com.ndqb.foodordering.pojo.WalletTransaction;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface WalletTransactionMapper {
    WalletTransactionResponse toResponse(WalletTransaction walletTransaction);
}
