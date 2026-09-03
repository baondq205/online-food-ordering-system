package com.ndqb.foodordering.config;

import com.ndqb.foodordering.pojo.Permission;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.UserRepository;
import com.ndqb.foodordering.utils.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.Set;
import java.util.stream.Collectors;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final UserRepository userRepository;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Prefix cho topic server -> client
        config.enableSimpleBroker("/topic");
        // Prefix cho message client -> server
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Native WebSocket (nhanh hơn, không cần SockJS)
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("http://localhost:5173", "http://127.0.0.1:5173");
        // Fallback với SockJS
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("http://localhost:5173", "http://127.0.0.1:5173")
                .withSockJS();
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor =
                        MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

                if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String authHeader = accessor.getFirstNativeHeader("Authorization");
                    if (authHeader != null && authHeader.startsWith("Bearer ")) {
                        String token = authHeader.substring(7);
                        try {
                            String username = JwtUtils.validateTokenAndGetUsername(token);
                            if (username != null) {
                                User user = userRepository
                                        .findByUsernameWithPermissions(username)
                                        .orElse(null);
                                if (user != null && Boolean.TRUE.equals(user.getIsActive())) {
                                    Set<SimpleGrantedAuthority> authorities = user.getRoles()
                                            .stream()
                                            .flatMap(role -> role.getPermissions().stream())
                                            .map(Permission::getPermissionName)
                                            .map(SimpleGrantedAuthority::new)
                                            .collect(Collectors.toSet());

                                    UsernamePasswordAuthenticationToken auth =
                                            new UsernamePasswordAuthenticationToken(
                                                    username, null, authorities);
                                    accessor.setUser(auth);
                                }
                            }
                        } catch (Exception ignored) {
                            // Token không hợp lệ, kết nối sẽ không có auth
                        }
                    }
                }
                return message;
            }
        });
    }
}
