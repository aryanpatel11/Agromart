package com.agromart.chat.repository;

import com.agromart.chat.model.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {
    @Query("select c from Conversation c where c.participantOne = :one and c.participantTwo = :two")
    Optional<Conversation> findExact(@Param("one") UUID one, @Param("two") UUID two);

    @Query("select c from Conversation c where c.participantOne = :userId or c.participantTwo = :userId order by c.updatedAt desc")
    List<Conversation> findForUser(@Param("userId") UUID userId);
}
