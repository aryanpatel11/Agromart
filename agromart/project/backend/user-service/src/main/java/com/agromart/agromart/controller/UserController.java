package com.agromart.agromart.controller;

import com.agromart.agromart.dto.GstVerifyRequest;
import com.agromart.agromart.dto.ProfileUpdateRequest;
import com.agromart.agromart.dto.PublicUserResponse;
import com.agromart.agromart.dto.UserResponse;
import com.agromart.agromart.service.GstVerificationService;
import com.agromart.agromart.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final GstVerificationService gstVerificationService;

    public UserController(UserService userService, GstVerificationService gstVerificationService) {
        this.userService = userService;
        this.gstVerificationService = gstVerificationService;
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return userService.getMe(requireLogin(authentication));
    }

    @PutMapping("/me")
    public UserResponse update(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateRequest request) {
        return userService.updateMe(requireLogin(authentication), request);
    }

    // Lets buyers see a seller's contact/profile info (and vice versa) on a
    // product page or chat thread. Public - no login required to view.
    @GetMapping("/{id}")
    public PublicUserResponse publicProfile(@PathVariable UUID id) {
        return userService.getPublicProfile(id);
    }

    // Sellers verify their GSTIN through gstinapi.in; on success this sets
    // gstVerified = true and stamps gstVerifiedAt, and the trade name is
    // pulled straight from the government registry data, not typed by hand.
    @PostMapping("/me/verify-gst")
    public UserResponse verifyGst(
            Authentication authentication,
            @Valid @RequestBody GstVerifyRequest request) {
        UUID userId = requireLogin(authentication);
        gstVerificationService.verify(userId, request.gstNumber());
        return userService.getMe(userId);
    }

    private UUID requireLogin(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof UUID userId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in to continue.");
        }
        return userId;
    }
}
