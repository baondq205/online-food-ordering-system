package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.request.RegisterRestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.pojo.Merchant;
import com.ndqb.foodordering.pojo.Restaurant;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface RestaurantMapper {

    @Mapping(target = "ownerName", source = "owner.user.fullName")
    RestaurantResponse toResponse(Restaurant restaurant);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "owner", source = "owner")
    @Mapping(target = "name", source = "request.name")
    @Mapping(target = "address", source = "request.address")
    @Mapping(target = "latitude", source = "request.latitude")
    @Mapping(target = "longitude", source = "request.longitude")
    @Mapping(target = "approvalStatus", constant = "PENDING")
    @Mapping(target = "imageUrl", ignore = true)
    @Mapping(target = "isOpen", constant = "false")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "categories", ignore = true)
    @Mapping(target = "carts", ignore = true)
    @Mapping(target = "vouchers", ignore = true)
    Restaurant toEntity(RegisterRestaurantRequest request, Merchant owner);
}
