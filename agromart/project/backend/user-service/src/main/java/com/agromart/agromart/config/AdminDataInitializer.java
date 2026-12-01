package com.agromart.agromart.config;

import com.agromart.agromart.model.Role;
import com.agromart.agromart.model.UserAccount;
import com.agromart.agromart.repository.UserAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminDataInitializer implements CommandLineRunner {

    private final UserAccountRepository repository;
    private final String adminEmail;

    public AdminDataInitializer(
            UserAccountRepository repository,
            @Value("${agromart.admin.email}") String adminEmail) {
        this.repository = repository;
        this.adminEmail = adminEmail;
    }

    @Override
    @Transactional
    public void run(String... args) {
        repository.findByEmailIgnoreCase(adminEmail).ifPresentOrElse(user -> {
            user.getRoles().clear();
            user.getRoles().add(Role.ADMIN);
            user.setEnabled(true);
            repository.save(user);
        }, () -> {
            UserAccount admin = new UserAccount();
            admin.setEmail(adminEmail.toLowerCase());
            admin.setEnabled(true);
            admin.getRoles().add(Role.ADMIN);
            repository.save(admin);
        });
    }
}
