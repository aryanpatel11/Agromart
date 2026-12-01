package com.agromart.chat.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "chat_conversations",
       uniqueConstraints = @UniqueConstraint(name = "uk_chat_participants", columnNames = {"participant_one", "participant_two"}))
public class Conversation {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "participant_one", nullable = false, columnDefinition = "binary(16)")
    private UUID participantOne;

    @Column(name = "participant_two", nullable = false, columnDefinition = "binary(16)")
    private UUID participantTwo;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void preUpdate() { updatedAt = LocalDateTime.now(); }

    public UUID getId() { return id; }
    public UUID getParticipantOne() { return participantOne; }
    public void setParticipantOne(UUID participantOne) { this.participantOne = participantOne; }
    public UUID getParticipantTwo() { return participantTwo; }
    public void setParticipantTwo(UUID participantTwo) { this.participantTwo = participantTwo; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void touch() { this.updatedAt = LocalDateTime.now(); }
}
