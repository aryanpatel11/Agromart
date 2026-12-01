package com.agromart.agromart.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "users",
       uniqueConstraints = {
           @UniqueConstraint(name = "uk_users_email", columnNames = "email"),
           @UniqueConstraint(name = "uk_users_phone", columnNames = "phone")
       })
public class UserAccount {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(length = 320)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(name = "second_phone", length = 20)
    private String secondPhone;

    @Column(nullable = false, length = 120)
    private String name = "";

    @Column(length = 255)
    private String address;

    @Column(length = 100)
    private String villageCity;

    @Column(length = 100)
    private String taluka;

    @Column(length = 100)
    private String district;

    @Column(length = 100)
    private String state;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private Set<Role> roles = new HashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_auth_providers", joinColumns = @JoinColumn(name = "user_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "provider", nullable = false)
    private Set<AuthProvider> authProviders = new HashSet<>();

    @Column(name = "firebase_uid", unique = true, length = 128)
    private String firebaseUid;

    @Column(name = "google_subject", unique = true, length = 255)
    private String googleSubject;

    @Column(nullable = false)
    private boolean enabled = true;

    // Seller GST (GSTIN) verification — set the first time a seller
    // successfully verifies a GST number against the external GSTIN API.
    @Column(name = "gst_number", length = 15)
    private String gstNumber;

    @Column(name = "gst_verified", nullable = false)
    private boolean gstVerified = false;

    @Column(name = "gst_verified_at")
    private LocalDateTime gstVerifiedAt;

    @Column(name = "gst_trade_name", length = 255)
    private String gstTradeName;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getSecondPhone() { return secondPhone; }
    public void setSecondPhone(String secondPhone) { this.secondPhone = secondPhone; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getVillageCity() { return villageCity; }
    public void setVillageCity(String villageCity) { this.villageCity = villageCity; }
    public String getTaluka() { return taluka; }
    public void setTaluka(String taluka) { this.taluka = taluka; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public Set<Role> getRoles() { return roles; }
    public Set<AuthProvider> getAuthProviders() { return authProviders; }
    public String getFirebaseUid() { return firebaseUid; }
    public void setFirebaseUid(String firebaseUid) { this.firebaseUid = firebaseUid; }
    public String getGoogleSubject() { return googleSubject; }
    public void setGoogleSubject(String googleSubject) { this.googleSubject = googleSubject; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public String getGstNumber() { return gstNumber; }
    public void setGstNumber(String gstNumber) { this.gstNumber = gstNumber; }
    public boolean isGstVerified() { return gstVerified; }
    public void setGstVerified(boolean gstVerified) { this.gstVerified = gstVerified; }
    public LocalDateTime getGstVerifiedAt() { return gstVerifiedAt; }
    public void setGstVerifiedAt(LocalDateTime gstVerifiedAt) { this.gstVerifiedAt = gstVerifiedAt; }
    public String getGstTradeName() { return gstTradeName; }
    public void setGstTradeName(String gstTradeName) { this.gstTradeName = gstTradeName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
