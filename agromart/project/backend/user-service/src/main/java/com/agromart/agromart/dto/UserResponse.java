package com.agromart.agromart.dto;

import com.agromart.agromart.model.Role;
import com.agromart.agromart.model.AuthProvider;

import java.util.Set;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        String email,
        String phone,
        String secondPhone,
        String address,
        String villageCity,
        String taluka,
        String district,
        String state,
        Set<Role> roles,
        Set<AuthProvider> authProviders,
        boolean enabled,
        String gstNumber,
        boolean gstVerified,
        String gstTradeName
) {}
