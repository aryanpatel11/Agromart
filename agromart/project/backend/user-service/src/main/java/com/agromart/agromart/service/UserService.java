package com.agromart.agromart.service;

import com.agromart.agromart.dto.AdminUserResponse;
import com.agromart.agromart.dto.ProfileUpdateRequest;
import com.agromart.agromart.dto.PublicUserResponse;
import com.agromart.agromart.dto.UserResponse;
import com.agromart.agromart.model.Role;
import com.agromart.agromart.model.UserAccount;
import com.agromart.agromart.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    private final UserAccountRepository repository;

    public UserService(UserAccountRepository repository) {
        this.repository = repository;
    }

    public UserResponse getMe(UUID userId) {
        return toResponse(find(userId));
    }

    public PublicUserResponse getPublicProfile(UUID userId) {
        UserAccount u = find(userId);
        if (!u.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return new PublicUserResponse(
                u.getId(), u.getName(), u.getPhone(), u.getSecondPhone(), u.getEmail(),
                u.getAddress(), u.getVillageCity(), u.getTaluka(), u.getDistrict(), u.getState(),
                u.isGstVerified(), u.getGstTradeName());
    }

    public List<AdminUserResponse> adminListUsers(Role role) {
        List<UserAccount> users = role == null
                ? repository.findAll()
                : repository.findAll().stream().filter(u -> u.getRoles().contains(role)).toList();
        return users.stream()
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null || b.getCreatedAt() == null) return 0;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .map(this::toAdminResponse)
                .toList();
    }

    public AdminUserResponse adminSetEnabled(UUID userId, boolean enabled) {
        UserAccount user = find(userId);
        if (user.getRoles().contains(Role.ADMIN) && !enabled) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Admin accounts cannot be disabled");
        }
        user.setEnabled(enabled);
        return toAdminResponse(repository.save(user));
    }

    private AdminUserResponse toAdminResponse(UserAccount u) {
        return new AdminUserResponse(
                u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getAddress(),
                u.getVillageCity(), u.getTaluka(), u.getDistrict(), u.getState(),
                java.util.Set.copyOf(u.getRoles()), java.util.Set.copyOf(u.getAuthProviders()),
                u.isEnabled(), u.getCreatedAt(), u.isGstVerified(), u.getGstNumber());
    }

    public UserResponse updateMe(UUID userId, ProfileUpdateRequest request) {
        UserAccount user = find(userId);

        user.setName(request.getName().trim());
        user.setPhone(blankToNull(request.getPhone()));
        user.setSecondPhone(blankToNull(request.getSecondPhone()));
        user.setAddress(blankToNull(request.getAddress()));
        user.setVillageCity(blankToNull(request.getVillageCity()));
        user.setTaluka(blankToNull(request.getTaluka()));
        user.setDistrict(blankToNull(request.getDistrict()));
        user.setState(blankToNull(request.getState()));

        return toResponse(repository.save(user));
    }

    private UserAccount find(UUID userId) {
        return repository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private UserResponse toResponse(UserAccount u) {
        return new UserResponse(
                u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getSecondPhone(),
                u.getAddress(), u.getVillageCity(), u.getTaluka(), u.getDistrict(),
                u.getState(), java.util.Set.copyOf(u.getRoles()),
                java.util.Set.copyOf(u.getAuthProviders()), u.isEnabled(),
                u.getGstNumber(), u.isGstVerified(), u.getGstTradeName());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
