package com.agromart.agromart.dto;

import com.agromart.agromart.model.Role;

import java.util.Set;
import java.util.UUID;

public record AuthResponse(
        String status,
        String message,
        String accessToken,
        UUID userId,
        String name,
        String email,
        String phone,
        Set<Role> roles
) {}
