package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.ChatMessageRequest;
import com.ndqb.foodordering.dto.response.ChatMessageResponse;

import java.util.List;

public interface ChatMessageService {
    List<ChatMessageResponse> getMessages(Long orderId, String username);
    ChatMessageResponse sendMessage(Long orderId, String username, ChatMessageRequest request);
}
