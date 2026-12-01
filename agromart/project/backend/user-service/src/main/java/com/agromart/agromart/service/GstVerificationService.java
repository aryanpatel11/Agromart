package com.agromart.agromart.service;

import com.agromart.agromart.model.Role;
import com.agromart.agromart.model.UserAccount;
import com.agromart.agromart.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class GstVerificationService {

    // 2-digit state code + 10-char PAN + 1-digit entity code + fixed 'Z' + 1 checksum char.
    private static final Pattern GSTIN_PATTERN =
            Pattern.compile("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$");

    private final UserAccountRepository repository;
    private final GstApiClient gstApiClient;

    public GstVerificationService(UserAccountRepository repository, GstApiClient gstApiClient) {
        this.repository = repository;
        this.gstApiClient = gstApiClient;
    }

    public UserAccount verify(UUID userId, String rawGstNumber) {
        UserAccount user = repository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!user.getRoles().contains(Role.SELLER)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only seller accounts can verify a GST number");
        }

        String gstNumber = rawGstNumber == null ? "" : rawGstNumber.trim().toUpperCase();
        if (!GSTIN_PATTERN.matcher(gstNumber).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "That doesn't look like a valid 15-character GSTIN (e.g. 27AAPFU0939F1ZV)");
        }

        GstApiClient.GstLookupResult result = gstApiClient.lookup(gstNumber);

        if (!result.isActive()) {
            String reason = result.errorMessage() != null
                    ? result.errorMessage()
                    : (result.status() != null
                        ? "This GSTIN's registration status is \"" + result.status() + "\", not Active."
                        : "This GSTIN could not be verified as an active registration.");
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, reason);
        }

        user.setGstNumber(gstNumber);
        user.setGstVerified(true);
        user.setGstVerifiedAt(LocalDateTime.now());
        user.setGstTradeName(
                result.tradeName() != null && !result.tradeName().isBlank()
                        ? result.tradeName()
                        : result.legalName()
        );

        return repository.save(user);
    }
}
