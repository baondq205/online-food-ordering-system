package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.service.DishService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/dishes")
@RequiredArgsConstructor
@CrossOrigin
public class DishController {
    private final DishService dishService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<DishResponse> create(@ModelAttribute DishRequest request,
                                            @RequestParam("image") MultipartFile image) {
        return ApiResponse.created("Thêm món thành công",
                dishService.createDish(request, image));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<DishResponse> update(@PathVariable Long id,
                                            @ModelAttribute DishRequest request,
                                            @RequestParam(value = "image", required = false)
                                            MultipartFile image) {
        return ApiResponse.success("Cập nhật món thành công",
                dishService.updateDish(id, request, image));
    }
}
