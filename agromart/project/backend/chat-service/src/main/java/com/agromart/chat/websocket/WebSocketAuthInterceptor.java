package com.agromart.chat.websocket;

import com.agromart.chat.security.JwtService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.util.List;
import java.util.UUID;

@Configuration
public class WebSocketAuthInterceptor implements ChannelInterceptor {
    private final JwtService jwtService;
    public WebSocketAuthInterceptor(JwtService jwtService) { this.jwtService = jwtService; }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);
        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String header = accessor.getFirstNativeHeader("Authorization");
            if (header == null || !header.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Authorization Bearer token is required");
            }
            try {
                String token = header.substring(7);
                UUID userId = jwtService.userId(token);
                accessor.setUser(new UsernamePasswordAuthenticationToken(userId, null, List.of()));
            } catch (Exception ex) {
                throw new IllegalArgumentException("Invalid Authorization token");
            }
        }
        return message;
    }
}
