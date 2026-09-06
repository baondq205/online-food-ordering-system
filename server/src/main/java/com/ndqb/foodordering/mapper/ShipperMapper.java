package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.ShipperResponse;
import com.ndqb.foodordering.pojo.Shipper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring", uses = {UserMapper.class})
public interface ShipperMapper {
    ShipperResponse toResponse(Shipper shipper);
}
