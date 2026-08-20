package com.agromart.agromart.service;

import com.agromart.agromart.dto.ProfileUpdateRequest;
import com.agromart.agromart.dto.UserResponse;
import com.agromart.agromart.model.UserAccount;
import com.agromart.agromart.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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
                java.util.Set.copyOf(u.getAuthProviders()), u.isEnabled());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
