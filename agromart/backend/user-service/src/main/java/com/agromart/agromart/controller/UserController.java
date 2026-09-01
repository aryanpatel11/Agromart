package com.agromart.agromart.controller;

import com.agromart.agromart.dto.ProfileUpdateRequest;
import com.agromart.agromart.dto.PublicUserResponse;
import com.agromart.agromart.dto.UserResponse;
import com.agromart.agromart.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return userService.getMe((UUID) authentication.getPrincipal());
    }

    @PutMapping("/me")
    public UserResponse update(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateRequest request) {
        return userService.updateMe((UUID) authentication.getPrincipal(), request);
    }

    // Lets buyers see a seller's contact/profile info (and vice versa) on a
    // product page or chat thread. Requires authentication but not a specific role.
    @GetMapping("/{id}")
    public PublicUserResponse publicProfile(@PathVariable UUID id) {
        return userService.getPublicProfile(id);
    }
}
