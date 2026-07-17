package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.pojo.User;
import org.mapstruct.Mapper;


@Mapper(componentModel = "spring")
public interface UserMapper {
    UserResponse toResponse(User user);
}
