package com.agromart.agromart.dto;

import com.agromart.agromart.model.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AuthRequest {

    @NotBlank
    private String token;

    @NotNull
    private Role requestedRole;

    private String name;
    private String phone;
    private String secondPhone;
    private String address;
    private String villageCity;
    private String taluka;
    private String district;
    private String state;

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public Role getRequestedRole() { return requestedRole; }
    public void setRequestedRole(Role requestedRole) { this.requestedRole = requestedRole; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getSecondPhone() { return secondPhone; }
    public void setSecondPhone(String secondPhone) { this.secondPhone = secondPhone; }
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
}
