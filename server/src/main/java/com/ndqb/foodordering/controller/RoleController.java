package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.RoleResponse;
import com.ndqb.foodordering.pojo.Role;
import com.ndqb.foodordering.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

//    @PostMapping("/permission/add/{roleId}")
//    public ResponseEntity<ApiResponse<RoleResponse>> addPermission(@PathVariable("roleId") Integer roleId,
//                                                                   @RequestBody Set<Integer> permissionIds,
//                                                                   RoleService roleService) {
//
//
//    }

}
