package com.ndqb.foodordering.utils;

import com.ndqb.foodordering.pojo.Role;
import com.ndqb.foodordering.pojo.User;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.JWSSigner;
import com.nimbusds.jose.JWSVerifier;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.MACVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;

import java.util.Date;
import java.util.Set;
import java.util.stream.Collectors;

public class JwtUtils {
    private static final String SECRET = "gieuirvnfsjuehrwarolzdflkoasdkosdoasieaorinvfkjfeiallalsss"; // 32 ký tự (AES key)
    private static final long EXPIRATION_MS = 600000; // 10 phút

    public static String generateToken(User user) {
        try {
            Set<String> roles = user.getRoles()
                    .stream()
                    .map(Role::getRoleName)
                    .collect(Collectors.toSet());

            JWSSigner signer = new MACSigner(SECRET);

            JWTClaimsSet claimsSet = new JWTClaimsSet.Builder()
                    .subject(user.getUsername())
                    .claim("role", roles)
                    .expirationTime(new Date(System.currentTimeMillis() + EXPIRATION_MS))
                    .issueTime(new Date())
                    .build();

            SignedJWT signedJWT = new SignedJWT(
                    new JWSHeader(JWSAlgorithm.HS256),
                    claimsSet
            );

            signedJWT.sign(signer);

            return signedJWT.serialize();
        } catch (Exception e) {
            throw new RuntimeException("Cannot generate JWT", e);
        }
    }

    public static String validateTokenAndGetUsername(String token) throws Exception {
        SignedJWT signedJWT = SignedJWT.parse(token);
        JWSVerifier verifier = new MACVerifier(SECRET);

        if (signedJWT.verify(verifier)) {
            Date expiration = signedJWT.getJWTClaimsSet().getExpirationTime();
            if (expiration.after(new Date())) {
                return signedJWT.getJWTClaimsSet().getSubject();
            }
        }
        return null;
    }
}
