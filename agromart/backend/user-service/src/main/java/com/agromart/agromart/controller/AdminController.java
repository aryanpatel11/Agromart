package com.agromart.agromart.controller;

import com.agromart.agromart.dto.AdminUserResponse;
import com.agromart.agromart.model.Role;
import com.agromart.agromart.service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    public List<AdminUserResponse> listUsers(@RequestParam(required = false) Role role) {
        return userService.adminListUsers(role);
    }

    @PatchMapping("/users/{id}/enabled")
    public AdminUserResponse setEnabled(@PathVariable UUID id, @RequestParam boolean enabled) {
        return userService.adminSetEnabled(id, enabled);
    }
}
