package com.agromart.chat.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateConversationRequest(@NotNull UUID otherUserId) {}
