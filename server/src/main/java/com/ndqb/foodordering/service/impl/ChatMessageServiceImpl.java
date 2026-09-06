package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.ChatMessageRequest;
import com.ndqb.foodordering.dto.response.ChatMessageResponse;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.ChatMessage;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.ChatMessageRepository;
import com.ndqb.foodordering.repository.OrderRepository;
import com.ndqb.foodordering.repository.UserRepository;
import com.ndqb.foodordering.service.ChatMessageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatMessageServiceImpl implements ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional(readOnly = true)
    public List<ChatMessageResponse> getMessages(Long orderId, String username) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderId));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại: " + username));

        validateOrderParticipant(order, user);

        List<ChatMessage> messages = chatMessageRepository.findByOrderIdOrderByCreatedAtAsc(orderId);
        return messages.stream().map(msg -> toResponse(msg, order)).toList();
    }

    @Override
    @Transactional
    public ChatMessageResponse sendMessage(Long orderId, String username, ChatMessageRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderId));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại: " + username));

        validateOrderParticipant(order, user);

        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setOrder(order);
        chatMessage.setSender(user);
        chatMessage.setMessage(request.getMessage().trim());
        chatMessage.setCreatedAt(LocalDateTime.now());

        ChatMessage saved = chatMessageRepository.save(chatMessage);
        ChatMessageResponse response = toResponse(saved, order);

        // Broadcast thời gian thực qua WebSocket đến tất cả người theo dõi đơn hàng
        try {
            messagingTemplate.convertAndSend("/topic/order/" + orderId + "/chat", response);
        } catch (Exception e) {
            log.error("Lỗi khi gửi WebSocket chat message cho đơn hàng #{}: {}", orderId, e.getMessage());
        }

        return response;
    }

    private void validateOrderParticipant(Order order, User user) {
        boolean isCustomer = order.getCustomer() != null &&
                order.getCustomer().getUser() != null &&
                order.getCustomer().getUser().getId().equals(user.getId());

        boolean isShipper = order.getShipper() != null &&
                order.getShipper().getUser() != null &&
                order.getShipper().getUser().getId().equals(user.getId());

        boolean isAdmin = user.getRoles().stream()
                .anyMatch(role -> "ADMIN".equalsIgnoreCase(role.getRoleName()) || "ROLE_ADMIN".equalsIgnoreCase(role.getRoleName()));

        if (!isCustomer && !isShipper && !isAdmin) {
            throw new ForbiddenExcepition("Bạn không có quyền tham gia cuộc trò chuyện này");
        }
    }

    private ChatMessageResponse toResponse(ChatMessage message, Order order) {
        ChatMessageResponse response = new ChatMessageResponse();
        response.setId(message.getId());
        response.setOrderId(order.getId());
        
        User sender = message.getSender();
        if (sender != null) {
            response.setSenderId(sender.getId());
            response.setSenderName(sender.getFullName());
            response.setSenderAvatar(sender.getAvatar());

            if (order.getCustomer() != null &&
                    order.getCustomer().getUser() != null &&
                    order.getCustomer().getUser().getId().equals(sender.getId())) {
                response.setSenderRole("CUSTOMER");
            } else if (order.getShipper() != null &&
                    order.getShipper().getUser() != null &&
                    order.getShipper().getUser().getId().equals(sender.getId())) {
                response.setSenderRole("SHIPPER");
            } else {
                response.setSenderRole("OTHER");
            }
        }

        response.setMessage(message.getMessage());
        response.setCreatedAt(message.getCreatedAt());
        return response;
    }
}
