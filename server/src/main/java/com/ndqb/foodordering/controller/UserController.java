package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.mapper.UserMapper;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.service.UserService;
import com.ndqb.foodordering.utils.PageableUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin
public class UserController {

    private final UserService userService;
    private final UserMapper userMapper;

    // @PreAuthorize("hasAnyAuthority('CREATE_USER')")
    // @PreAuthorize("hasAnyAuthority('UPDATE_USER')")
    @PutMapping("/{id}")
    public ApiResponse<UserResponse> updateUser(@RequestBody UserRequest request,
            @PathVariable(value = "id") Long userId, Principal principal) {
        UserResponse user = userService.getUserByUsername(principal.getName());
        if (user.getId() != userId && !user.getRoles().contains("ADMIN")) {
            throw new ForbiddenExcepition("Không thể cập nhật thông tin tài khoản này!");
        }
        return ApiResponse.success("Cập nhật thông tin thành công!", userService.updateUser(userId, request));
    }

    // @PreAuthorize("hasAnyAuthority('GET_USERS')")
    @GetMapping
    public ApiResponse<Page<UserResponse>> list(@RequestParam Map<String, String> params,
        @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Pageable pageable = PageableUtil.creatPageable(page, size, sortBy, sortDir);
        return ApiResponse.success(userService.getUsers(params, pageable));
    }

    // @PreAuthorize("hasAnyAuthority('GET_PROFILE')")
    @GetMapping("/profile")
    public ApiResponse<UserResponse> getUser(Principal principal) {
        UserResponse response = userService.getUserByUsername(principal.getName());
        return ApiResponse.success(response);
    }

    @PreAuthorize("hasAnyAuthority('GET_USER')")
    @GetMapping("/{id}")
    public ApiResponse<UserResponse> getUserById(@PathVariable(value = "id") Long userId) {
        User user = userService.getUserById(userId);
        return ApiResponse.success(userMapper.toResponse(user));
    }

    @PreAuthorize("hasAnyAuthority('SET_ROLE')")
    @PutMapping("/{id}/set-role")
    public ApiResponse<UserResponse> setRole(@PathVariable("id") Long userId, @RequestBody Set<Long> roleIds) {
        UserResponse response = userService.setUserRole(userId, roleIds);
        return ApiResponse.success("Thêm vai trò thành công!", response);
    }

    @PreAuthorize("hasAnyAuthority('REMOVE_ROLE')")
    @PutMapping("/{id}/remove-role")
    public ApiResponse<UserResponse> removeRole(@PathVariable("id") Long userId, @RequestBody Set<Long> roleIds) {
        UserResponse response = userService.removeUserRole(userId, roleIds);
        return ApiResponse.success("Xóa vai trò thành công!", response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable(value = "id") Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

}
