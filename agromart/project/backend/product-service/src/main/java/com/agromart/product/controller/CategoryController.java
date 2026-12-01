package com.agromart.product.controller;

import com.agromart.product.dto.CategoryRequest;
import com.agromart.product.dto.CategoryResponse;
import com.agromart.product.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

// Admin checks are done manually (requireAdmin below) rather than with
// @PreAuthorize("hasRole('ADMIN')"), consistent with the rest of the backend.
@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping("/active")
    public List<CategoryResponse> activeCategories() {
        return categoryService.activeCategories();
    }

    @GetMapping
    public List<CategoryResponse> allCategories(Authentication authentication) {
        requireAdmin(authentication);
        return categoryService.allCategories();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(Authentication authentication, @Valid @RequestBody CategoryRequest request) {
        requireAdmin(authentication);
        return categoryService.create(request);
    }

    @PutMapping("/{id}")
    public CategoryResponse update(
            Authentication authentication,
            @PathVariable UUID id,
            @Valid @RequestBody CategoryRequest request) {
        requireAdmin(authentication);
        return categoryService.update(id, request);
    }

    @PatchMapping("/{id}/active")
    public CategoryResponse setActive(
            Authentication authentication,
            @PathVariable UUID id,
            @RequestParam boolean active) {
        requireAdmin(authentication);
        return categoryService.setActive(id, active);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication authentication, @PathVariable UUID id) {
        requireAdmin(authentication);
        categoryService.delete(id);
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
