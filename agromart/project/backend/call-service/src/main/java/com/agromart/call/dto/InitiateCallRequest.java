package com.agromart.call.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record InitiateCallRequest(
        @NotNull(message = "sellerId is required")
        UUID sellerId,

        // The buyer's own phone number, in whatever format they typed it —
        // normalized to E.164 inside CallSessionService. On a Twilio trial
        // account this number must also be one of your Verified Caller IDs.
        @NotBlank(message = "buyerPhone is required")
        String buyerPhone
) {}
