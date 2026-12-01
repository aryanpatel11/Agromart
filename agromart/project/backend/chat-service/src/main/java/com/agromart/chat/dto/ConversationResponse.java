package com.agromart.chat.dto;

import com.agromart.chat.model.Conversation;
import java.time.LocalDateTime;
import java.util.UUID;

public record ConversationResponse(
        UUID id,
        UUID otherUserId,
        String lastMessage,
        LocalDateTime lastMessageAt,
        long unreadCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
