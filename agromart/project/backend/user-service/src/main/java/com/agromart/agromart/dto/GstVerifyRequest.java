package com.agromart.agromart.dto;

import jakarta.validation.constraints.NotBlank;

// Format is validated (and the value normalized to uppercase) inside
// GstVerificationService rather than here with @Pattern, so a lowercase or
// stray-whitespace GSTIN gets cleaned up first instead of just failing.
public record GstVerifyRequest(
        @NotBlank(message = "GST number is required")
        String gstNumber
) {}
