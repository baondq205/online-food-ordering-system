package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.ChatMessageRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.ChatMessageResponse;
import com.ndqb.foodordering.service.ChatMessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/orders/{orderId}/chat")
@RequiredArgsConstructor
@CrossOrigin
public class ChatMessageController {

    private final ChatMessageService chatMessageService;

    @GetMapping
    public ApiResponse<List<ChatMessageResponse>> getMessages(@PathVariable Long orderId, Principal principal) {
        List<ChatMessageResponse> messages = chatMessageService.getMessages(orderId, principal.getName());
        return ApiResponse.success("Tải lịch sử tin nhắn thành công", messages);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ChatMessageResponse> sendMessage(
            @PathVariable Long orderId,
            @Valid @RequestBody ChatMessageRequest request,
            Principal principal) {
        ChatMessageResponse response = chatMessageService.sendMessage(orderId, principal.getName(), request);
        return ApiResponse.created("Gửi tin nhắn thành công", response);
    }
}
