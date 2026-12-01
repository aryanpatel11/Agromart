package com.agromart.chat.controller;

import com.agromart.chat.dto.*;
import com.agromart.chat.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService chatService;
    public ChatController(ChatService chatService) { this.chatService = chatService; }

    @PostMapping("/conversations")
    public ConversationResponse createConversation(Authentication auth, @Valid @RequestBody CreateConversationRequest request) {
        return chatService.createOrGetConversation(userId(auth), request.otherUserId());
    }

    @GetMapping("/conversations")
    public List<ConversationResponse> conversations(Authentication auth) {
        return chatService.listConversations(userId(auth));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public Page<MessageResponse> messages(Authentication auth, @PathVariable UUID conversationId,
                                           @RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "50") int size) {
        return chatService.messages(userId(auth), conversationId, page, size);
    }

    @PostMapping("/conversations/{conversationId}/messages")
    public MessageResponse send(Authentication auth, @PathVariable UUID conversationId,
                                @Valid @RequestBody SendMessageRequest request) {
        return chatService.sendMessage(userId(auth), conversationId, request);
    }

    @PatchMapping("/conversations/{conversationId}/read")
    public ResponseEntity<Void> markRead(Authentication auth, @PathVariable UUID conversationId) {
        chatService.markRead(userId(auth), conversationId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/unread-count")
    public UnreadCountResponse unreadCount(Authentication auth) {
        return chatService.unreadCount(userId(auth));
    }

    private UUID userId(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof UUID id)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in to continue.");
        }
        return id;
    }
}
