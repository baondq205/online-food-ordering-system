package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.pojo.Role;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface RoleMapper {
    RoleResponse toResponse(Role role);
}
