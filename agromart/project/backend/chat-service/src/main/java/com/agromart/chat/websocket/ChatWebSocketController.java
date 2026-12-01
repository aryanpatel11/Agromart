package com.agromart.chat.websocket;

import com.agromart.chat.dto.MessageResponse;
import com.agromart.chat.dto.SendMessageRequest;
import com.agromart.chat.dto.WsSendMessageRequest;
import com.agromart.chat.service.ChatService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;
import org.springframework.security.core.Authentication;

import java.util.UUID;

@Controller
public class ChatWebSocketController {

    private final ChatService chatService;

    public ChatWebSocketController(ChatService chatService) {
        this.chatService = chatService;
    }

    @MessageMapping("/chat.send")
    public MessageResponse send(
            WsSendMessageRequest request,
            Authentication authentication) {

        UUID userId = (UUID) authentication.getPrincipal();

        return chatService.sendMessage(
                userId,
                request.conversationId(),
                new SendMessageRequest(request.content())
        );
    }
}