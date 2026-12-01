package com.agromart.agromart.service;

import com.agromart.agromart.dto.AuthRequest;
import com.agromart.agromart.dto.AuthResponse;
import com.agromart.agromart.model.AuthProvider;
import com.agromart.agromart.model.Role;
import com.agromart.agromart.model.UserAccount;
import com.agromart.agromart.repository.UserAccountRepository;
import com.agromart.agromart.security.JwtService;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.google.firebase.auth.FirebaseToken;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.Locale;

@Service
public class AuthService {

    private final UserAccountRepository repository;
    private final JwtService jwtService;
    private final String googleClientId;
    private final String adminEmail;
    private final FirebaseAuthService firebaseAuthService;

    public AuthService(
            UserAccountRepository repository,
            JwtService jwtService,
            @Value("${agromart.google.client-id:}") String googleClientId,
            @Value("${agromart.admin.email}") String adminEmail,
            FirebaseAuthService firebaseAuthService) {

        this.repository = repository;
        this.jwtService = jwtService;
        this.googleClientId = googleClientId;
        this.adminEmail = adminEmail.toLowerCase(Locale.ROOT);
        this.firebaseAuthService = firebaseAuthService;
    }

    public AuthResponse google(AuthRequest request) {

        GoogleIdToken.Payload payload = verifyGoogleToken(
                request.getToken()
        );

        String email = payload.getEmail();
        String subject = payload.getSubject();

        String tokenName = payload.get("name") == null
                ? null
                : payload.get("name").toString();

        UserAccount user = repository.findByGoogleSubject(subject)
                .or(() -> repository.findByEmailIgnoreCase(email))
                .orElse(null);

        if (user == null) {

            validateRegistration(
                    request,
                    email,
                    null
            );

            user = new UserAccount();

            user.setEmail(
                    email.toLowerCase(Locale.ROOT)
            );

            user.setGoogleSubject(subject);

            user.getAuthProviders().add(
                    AuthProvider.GOOGLE
            );

            user.setName(
                    blankToDefault(
                            request.getName(),
                            tokenName
                    )
            );

            applyRegistrationFields(
                    user,
                    request
            );

            addRequestedRole(
                    user,
                    request.getRequestedRole(),
                    email
            );

            user = repository.save(user);

        } else {

            ensureEnabled(user);

            user.getAuthProviders().add(
                    AuthProvider.GOOGLE
            );

            if (user.getGoogleSubject() == null) {
                user.setGoogleSubject(subject);
            }

            if (user.getName() == null ||
                    user.getName().isBlank()) {

                if (tokenName != null) {
                    user.setName(tokenName);
                }
            }

            addRequestedRoleIfAllowed(
                    user,
                    request.getRequestedRole()
            );

            user = repository.save(user);
        }

        return response(
                user,
                "Google authentication successful"
        );
    }

    public AuthResponse phone(AuthRequest request) {

        FirebaseToken decodedToken;

        try {

            decodedToken =
                    firebaseAuthService.verifyIdToken(
                            request.getToken()
                    );

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid Firebase ID token"
            );
        }

        String uid = decodedToken.getUid();

        String email = decodedToken.getEmail();

        Object phoneClaim =
                decodedToken.getClaims().get("phone_number");

        String phone =
                phoneClaim == null
                        ? null
                        : phoneClaim.toString();

        if (phone == null || phone.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Firebase token does not contain a phone number"
            );
        }

        UserAccount user =
                repository.findByFirebaseUid(uid)
                        .orElse(null);

        if (user == null) {

            user = repository.findByPhone(phone)
                    .orElse(null);
        }

        if (user == null && email != null) {

            user = repository.findByEmailIgnoreCase(email)
                    .orElse(null);
        }

        if (user == null) {

            validateRegistration(
                    request,
                    email,
                    phone
            );

            user = new UserAccount();

            user.setFirebaseUid(uid);

            user.setPhone(phone);

            user.setEmail(
                    normalize(email)
            );

            user.setName(
                    request.getName() == null
                            ? ""
                            : request.getName().trim()
            );

            user.getAuthProviders().add(
                    AuthProvider.PHONE
            );

            applyRegistrationFields(
                    user,
                    request
            );

            addRequestedRole(
                    user,
                    request.getRequestedRole(),
                    email
            );

            user = repository.save(user);

        } else {

            ensureEnabled(user);

            user.getAuthProviders().add(
                    AuthProvider.PHONE
            );

            if (user.getFirebaseUid() == null) {

                user.setFirebaseUid(uid);
            }

            if (user.getPhone() == null) {

                user.setPhone(phone);
            }

            addRequestedRoleIfAllowed(
                    user,
                    request.getRequestedRole()
            );

            user = repository.save(user);
        }

        return response(
                user,
                "Phone authentication successful"
        );
    }

    private GoogleIdToken.Payload verifyGoogleToken(
            String token
    ) {

        if (googleClientId == null ||
                googleClientId.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Google client ID is not configured"
            );
        }

        try {

            GoogleIdTokenVerifier verifier =
                    new GoogleIdTokenVerifier.Builder(
                            new NetHttpTransport(),
                            GsonFactory.getDefaultInstance()
                    )
                    .setAudience(
                            Collections.singletonList(
                                    googleClientId
                            )
                    )
                    .build();

            GoogleIdToken idToken =
                    verifier.verify(token);

            if (idToken == null) {

                throw new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid Google ID token"
                );
            }

            return idToken.getPayload();

        } catch (ResponseStatusException ex) {

            throw ex;

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid Google ID token"
            );
        }
    }

    private void validateRegistration(
            AuthRequest request,
            String email,
            String verifiedPhone
    ) {

        if (request.getRequestedRole() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "requestedRole is required for a new account"
            );
        }

        if (request.getRequestedRole() == Role.ADMIN) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Admin accounts are created by the system administrator"
            );
        }

        if (email != null &&
                email.equalsIgnoreCase(adminEmail)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This email is reserved for the administrator"
            );
        }

        if (request.getRequestedRole() == Role.SELLER) {

            if (isBlank(request.getName()) ||
                    isBlank(request.getPhone()) ||
                    isBlank(request.getAddress()) ||
                    isBlank(request.getVillageCity()) ||
                    isBlank(request.getTaluka()) ||
                    isBlank(request.getDistrict()) ||
                    isBlank(request.getState())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Seller registration requires name, phone, address, village/city, taluka, district and state"
                );
            }

        } else if (isBlank(request.getName())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name is required for a new buyer account"
            );
        }

        if (verifiedPhone != null &&
                request.getPhone() != null &&
                !verifiedPhone.equals(
                        request.getPhone()
                ) &&
                request.getRequestedRole() == Role.SELLER) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Seller phone must match the verified phone number"
            );
        }
    }

    private void applyRegistrationFields(
            UserAccount user,
            AuthRequest request
    ) {

        if (!isBlank(request.getPhone())) {

            user.setPhone(
                    request.getPhone().trim()
            );
        }

        user.setSecondPhone(
                blankToNull(
                        request.getSecondPhone()
                )
        );

        user.setAddress(
                blankToNull(
                        request.getAddress()
                )
        );

        user.setVillageCity(
                blankToNull(
                        request.getVillageCity()
                )
        );

        user.setTaluka(
                blankToNull(
                        request.getTaluka()
                )
        );

        user.setDistrict(
                blankToNull(
                        request.getDistrict()
                )
        );

        user.setState(
                blankToNull(
                        request.getState()
                )
        );
    }

    private void addRequestedRole(
            UserAccount user,
            Role role,
            String email
    ) {

        if (email != null &&
                email.equalsIgnoreCase(adminEmail)) {

            user.getRoles().add(
                    Role.ADMIN
            );

            return;
        }

        if (role == null ||
                role == Role.ADMIN) {

            return;
        }

        user.getRoles().add(role);
    }

    private void addRequestedRoleIfAllowed(
            UserAccount user,
            Role role
    ) {

        if (role == null ||
                role == Role.ADMIN) {

            return;
        }

        if (user.getEmail() != null &&
                user.getEmail().equalsIgnoreCase(
                        adminEmail
                )) {

            return;
        }

        user.getRoles().add(role);
    }

    private AuthResponse response(
            UserAccount user,
            String message
    ) {

        return new AuthResponse(
                "SUCCESS",
                message,
                jwtService.generateToken(
                        user.getId(),
                        user.getEmail(),
                        user.getRoles()
                ),
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                java.util.Set.copyOf(
                        user.getRoles()
                )
        );
    }

    private void ensureEnabled(
            UserAccount user
    ) {

        if (!user.isEnabled()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "User account is disabled"
            );
        }
    }

    private static String normalize(
            String value
    ) {

        return value == null ||
                value.isBlank()
                ? null
                : value.toLowerCase(
                        Locale.ROOT
                );
    }

    private static String blankToDefault(
            String preferred,
            String fallback
    ) {

        return isBlank(preferred)
                ? (
                    fallback == null
                            ? ""
                            : fallback.trim()
                )
                : preferred.trim();
    }

    private static String blankToNull(
            String value
    ) {

        return isBlank(value)
                ? null
                : value.trim();
    }

    private static boolean isBlank(
            String value
    ) {

        return value == null ||
                value.isBlank();
    }
}