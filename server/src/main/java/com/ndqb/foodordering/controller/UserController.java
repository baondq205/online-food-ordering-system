package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.mapper.UserMapper;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.coyote.Response;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserMapper userMapper;

//    @PreAuthorize("hasAnyAuthority('CREATE_USER')")
    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UserResponse> createUser(@Valid @RequestBody UserRequest rq) {
        return ApiResponse.created("Tạo tài khoản thành công!", userService.createUser(rq));
    }

    @PreAuthorize("hasAnyAuthority('UPDATE_USER')")
    @PutMapping("/secure/users/{userId}")
    public ApiResponse<UserResponse> updateUser(@RequestBody UserRequest rq
            , @PathVariable(value="userId") Integer userId, Principal principal) {
        User user = userService.getUserByUsername(principal.getName());
        if (user.getId() != userId) {
            throw new ForbiddenExcepition("Không thể cập nhật thông tin tài khoản này!");
        }
        return ApiResponse.success("Cập nhật thông tin thành công!",userService.updateUser(userId, rq));
    }

    @PreAuthorize("hasAnyAuthority('GET_USERS')")
    @GetMapping("/secure/users")
    public ApiResponse<List<UserResponse>> list(@RequestParam Map<String, String> params) {
        List<UserResponse> res = userService.getAllUser(params);
        return ApiResponse.success(res);
    }

    @PreAuthorize("hasAnyAuthority('GET_USER')")
    @GetMapping("/secure/user")
    public ApiResponse<UserResponse> getUser(Principal principal) {
        User user = userService.getUserByUsername(principal.getName());
        return ApiResponse.success(userMapper.toResponse(user));
    }

    @PreAuthorize("hasAnyAuthority('GET_USER')")
    @GetMapping("/secure/users/{userId}")
    public ApiResponse<UserResponse> getUserById(@PathVariable(value = "userId") Integer userId) {
        User user = userService.getUserById(userId);
        return ApiResponse.success(userMapper.toResponse(user));
    }

    @PreAuthorize("hasAnyAuthority('SET_ROLE')")
    @PutMapping("/secure/user/{userId}/set-role")
    public ApiResponse<UserResponse> setRole(@PathVariable("userId") Integer userId,@RequestBody Set<Integer> roleIds) {
        UserResponse response = userService.setUserRole(userId,roleIds);
        return ApiResponse.success("Thêm vai trò thành công!",response);
    }

    @PreAuthorize("hasAnyAuthority('REMOVE_ROLE')")
    @PutMapping("/secure/user/{userId}/remove-role")
    public ApiResponse<UserResponse> removeRole(@PathVariable("userId") Integer userId, @RequestBody Set<Integer> roleIds) {
          UserResponse response = userService.removeUserRole(userId, roleIds);
        return ApiResponse.success("Xóa vai trò thành công!",response);
    }


}
