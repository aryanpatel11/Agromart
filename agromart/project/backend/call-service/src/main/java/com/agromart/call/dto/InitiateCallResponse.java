package com.agromart.call.dto;

public record InitiateCallResponse(
        String twilioNumber,   // dial this number — frontend opens tel:<this>
        int expiresInSeconds
) {}
