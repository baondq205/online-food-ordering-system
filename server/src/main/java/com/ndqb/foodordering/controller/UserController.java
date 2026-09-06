package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.aspect.annotation.CheckPermission;
import com.ndqb.foodordering.dto.request.UserRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.UserResponse;
import com.ndqb.foodordering.dto.response.WalletResponse;
import com.ndqb.foodordering.mapper.UserMapper;
import com.ndqb.foodordering.service.UserService;
import com.ndqb.foodordering.service.WalletService;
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

    @GetMapping
    @CheckPermission({"GET_USERS"})
    public ApiResponse<Page<UserResponse>> list(@RequestParam Map<String, String> params,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "10") int size,
                                                @RequestParam(defaultValue = "id") String sortBy,
                                                @RequestParam(defaultValue = "desc") String sortDir) {
        Pageable pageable = PageableUtil.creatPageable(page, size, sortBy, sortDir);
        return ApiResponse.success(userService.getUsers(params, pageable));
    }

    @GetMapping("/{id}")
    @CheckPermission({"GET_USERS"})
    public ApiResponse<UserResponse> retrieve(@PathVariable Long id) {
        return ApiResponse.success(userMapper.toResponse(userService.getUserById(id)));
    }

    @PutMapping("/{id}")
    @CheckPermission({"UPDATE_USER"})
    public ApiResponse<UserResponse> updateUser(@RequestBody UserRequest request, @PathVariable Long id) {
        return ApiResponse.success("Cập nhật thông tin thành công!",
                userService.updateUser(id, request));
    }

    @PostMapping("/{id}/roles")
    @CheckPermission({"SET_ROLE"})
    public ApiResponse<UserResponse> setRole(@PathVariable Long id, @RequestBody Set<Long> roleIds) {
        UserResponse response = userService.setUserRole(id, roleIds);
        return ApiResponse.success("Thêm vai trò thành công!", response);
    }

    @DeleteMapping("/{id}/roles")
    @CheckPermission({"REMOVE_ROLE"})
    public ApiResponse<UserResponse> removeRole(@PathVariable("id") Long userId, @RequestBody Set<Long> roleIds) {
        UserResponse response = userService.removeUserRole(userId, roleIds);
        return ApiResponse.success("Xóa vai trò khỏi người dùng thành công!", response);
    }

    @DeleteMapping("/{id}")
    @CheckPermission({"DELETE_USER"})
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/profile")
    public ApiResponse<UserResponse> getProfile(Principal principal) {
        return ApiResponse.success(userService.getUserByUsername(principal.getName()));
    }

    @PatchMapping("/change-password")
    public ApiResponse<Void> changePassword(Principal principal,
                                            @RequestParam String oldPassword,
                                            @RequestParam String newPassword) {
        userService.changePassword(principal.getName(), oldPassword, newPassword);
        return ApiResponse.success("Đổi mật khẩu thành công", null);
    }
}
