package com.agromart.chat.dto;

import com.agromart.chat.model.Message;
import java.time.LocalDateTime;
import java.util.UUID;

public record MessageResponse(
        UUID id,
        UUID conversationId,
        UUID senderId,
        UUID receiverId,
        String content,
        LocalDateTime createdAt,
        LocalDateTime readAt
) {
    public static MessageResponse from(Message m) {
        return new MessageResponse(m.getId(), m.getConversation().getId(), m.getSenderId(), m.getReceiverId(), m.getContent(), m.getCreatedAt(), m.getReadAt());
    }
}
