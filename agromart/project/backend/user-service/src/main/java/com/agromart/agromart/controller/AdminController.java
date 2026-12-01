package com.agromart.agromart.controller;

import com.agromart.agromart.dto.AdminUserResponse;
import com.agromart.agromart.model.Role;
import com.agromart.agromart.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

/**
 * Admin check is done manually here (requireAdmin below) instead of with
 * @PreAuthorize("hasRole('ADMIN')"), to rule out Spring's method-security AOP
 * layer itself as a source of unexpected 403s - this reads the same role
 * information straight off the Authentication object.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    public List<AdminUserResponse> listUsers(Authentication authentication, @RequestParam(required = false) Role role) {
        requireAdmin(authentication);
        return userService.adminListUsers(role);
    }

    @PatchMapping("/users/{id}/enabled")
    public AdminUserResponse setEnabled(Authentication authentication, @PathVariable UUID id, @RequestParam boolean enabled) {
        requireAdmin(authentication);
        return userService.adminSetEnabled(id, enabled);
    }

    private void requireAdmin(Authentication authentication) {
        if (authentication == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in to continue.");
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required.");
        }
    }
}
