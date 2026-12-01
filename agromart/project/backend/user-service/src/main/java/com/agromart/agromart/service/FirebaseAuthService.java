package com.agromart.agromart.service;

import com.google.firebase.FirebaseApp;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.auth.UserRecord;
import org.springframework.stereotype.Service;

@Service
public class FirebaseAuthService {

    private final FirebaseApp firebaseApp;

    public FirebaseAuthService(FirebaseApp firebaseApp) {
        this.firebaseApp = firebaseApp;
    }

    public FirebaseToken verifyIdToken(String idToken) throws Exception {
        return FirebaseAuth.getInstance(firebaseApp)
                .verifyIdToken(idToken, true);
    }

    public UserRecord getUser(String uid) throws Exception {
        return FirebaseAuth.getInstance(firebaseApp)
                .getUser(uid);
    }
}