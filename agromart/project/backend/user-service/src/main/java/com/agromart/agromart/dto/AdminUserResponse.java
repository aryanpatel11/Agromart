package com.agromart.agromart.dto;

import com.agromart.agromart.model.AuthProvider;
import com.agromart.agromart.model.Role;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

public record AdminUserResponse(
        UUID id,
        String name,
        String email,
        String phone,
        String address,
        String villageCity,
        String taluka,
        String district,
        String state,
        Set<Role> roles,
        Set<AuthProvider> authProviders,
        boolean enabled,
        LocalDateTime createdAt,
        boolean gstVerified,
        String gstNumber
) {}
