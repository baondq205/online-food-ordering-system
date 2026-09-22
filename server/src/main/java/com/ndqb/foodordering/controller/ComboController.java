package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.ComboRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.ComboResponse;
import com.ndqb.foodordering.service.ComboService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/combos")
@RequiredArgsConstructor
@CrossOrigin
public class ComboController {
    private final ComboService comboService;

    @GetMapping("/public")
    public ApiResponse<List<ComboResponse>> list(@RequestParam Long restaurantId) {
        return ApiResponse.success(comboService.getByRestaurantId(restaurantId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('CREATE_DISH')")
    public ApiResponse<ComboResponse> create(@Valid @RequestBody ComboRequest request) {
        return ApiResponse.created("Thêm combo thành công", comboService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('EDIT_DISH')")
    public ApiResponse<ComboResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ComboRequest request
    ) {
        return ApiResponse.success("Cập nhật combo thành công", comboService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('DELETE_DISH')")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        comboService.delete(id);
        return ApiResponse.success(null);
    }
}
