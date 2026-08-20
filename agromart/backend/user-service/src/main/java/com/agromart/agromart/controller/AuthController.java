package com.agromart.agromart.controller;

import com.agromart.agromart.dto.AuthRequest;
import com.agromart.agromart.dto.AuthResponse;
import com.agromart.agromart.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/google")
    public AuthResponse google(@Valid @RequestBody AuthRequest request) {
        return authService.google(request);
    }

    @PostMapping("/phone")
    public AuthResponse phone(@Valid @RequestBody AuthRequest request) {
        return authService.phone(request);
    }
}
