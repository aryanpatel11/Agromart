package com.agromart.agromart.repository;

import com.agromart.agromart.model.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserAccountRepository extends JpaRepository<UserAccount, UUID> {
    Optional<UserAccount> findByEmailIgnoreCase(String email);
    Optional<UserAccount> findByPhone(String phone);
    Optional<UserAccount> findByFirebaseUid(String firebaseUid);
    Optional<UserAccount> findByGoogleSubject(String googleSubject);
}
