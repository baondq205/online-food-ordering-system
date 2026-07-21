package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.UserRequest;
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

    @PreAuthorize("hasAnyAuthority('CREATE_USER')")
    @PostMapping("/auth/register")
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody UserRequest rq) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createUser(rq));
    }

    @PreAuthorize("hasAnyAuthority('UPDATE_USER')")
    @PutMapping("/secure/users/{userId}")
    public ResponseEntity<UserResponse> updateUser(@RequestBody UserRequest rq
            , @PathVariable(value="userId") Integer userId, Principal principal) {
        User user = userService.getUserByUsername(principal.getName());
        if (user.getId() != userId) {
            throw new ForbiddenExcepition("Unable to update other user information");
        }
        return ResponseEntity.ok(userService.updateUser(userId, rq));
    }

    @PreAuthorize("hasAnyAuthority('GET_USERS')")
    @GetMapping("/secure/users")
    public ResponseEntity<List<UserResponse>> list(@RequestParam Map<String, String> params) {
        List<UserResponse> res = userService.getAllUser(params);
        return ResponseEntity.ok(res);
    }

    @PreAuthorize("hasAnyAuthority('GET_USER')")
    @GetMapping("/secure/user")
    public ResponseEntity<UserResponse> getUser(Principal principal) {
        User user = userService.getUserByUsername(principal.getName());
        return ResponseEntity.ok(userMapper.toResponse(user));
    }

    @PreAuthorize("hasAnyAuthority('GET_USER')")
    @GetMapping("/secure/users/{userId}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable(value = "userId") Integer userId) {
        User user = userService.getUserById(userId);
        return ResponseEntity.ok(userMapper.toResponse(user));
    }

    @PreAuthorize("hasAnyAuthority('SET_ROLE')")
    @PutMapping("/secure/user/{userId}/set-role")
    public ResponseEntity<?> setRole(@PathVariable("userId") Integer userId,@RequestBody Set<Integer> roleIds) {
        userService.setUserRole(userId,roleIds);
        return ResponseEntity.ok("User role updated");
    }

    @PreAuthorize("hasAnyAuthority('REMOVE_ROLE')")
    @PutMapping("/secure/user/{userId}/remove-role")
    public ResponseEntity<?> removeRole(@PathVariable("userId") Integer userId, @RequestBody Set<Integer> roleIds) {
        userService.removeUserRole(userId, roleIds);
        return ResponseEntity.ok("User roles have been removed");
    }


}
