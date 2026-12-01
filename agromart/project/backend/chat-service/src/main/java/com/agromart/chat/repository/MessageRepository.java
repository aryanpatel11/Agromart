package com.agromart.chat.repository;

import com.agromart.chat.model.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.UUID;

public interface MessageRepository extends JpaRepository<Message, UUID> {
    Page<Message> findByConversationIdOrderByCreatedAtDesc(UUID conversationId, Pageable pageable);

    @Modifying
    @Query("update Message m set m.readAt = :readAt where m.conversation.id = :conversationId and m.receiverId = :userId and m.readAt is null")
    int markConversationRead(@Param("conversationId") UUID conversationId, @Param("userId") UUID userId, @Param("readAt") LocalDateTime readAt);

    java.util.Optional<Message> findTopByConversationIdOrderByCreatedAtDesc(UUID conversationId);

    long countByConversationIdAndReceiverIdAndReadAtIsNull(UUID conversationId, UUID receiverId);

    long countByReceiverIdAndReadAtIsNull(UUID receiverId);
}
