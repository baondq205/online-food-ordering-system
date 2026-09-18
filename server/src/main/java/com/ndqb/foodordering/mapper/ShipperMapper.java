package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.ShipperResponse;
import com.ndqb.foodordering.pojo.Shipper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", uses = {UserMapper.class})
public interface ShipperMapper {
    @Mapping(target = "averageRating", ignore = true)
    ShipperResponse toResponse(Shipper shipper);
}

