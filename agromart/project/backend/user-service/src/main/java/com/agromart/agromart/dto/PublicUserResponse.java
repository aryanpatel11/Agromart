package com.agromart.agromart.dto;

import java.util.UUID;

public record PublicUserResponse(
        UUID id,
        String name,
        String phone,
        String secondPhone,
        String email,
        String address,
        String villageCity,
        String taluka,
        String district,
        String state,
        boolean gstVerified,
        String gstTradeName
) {}
