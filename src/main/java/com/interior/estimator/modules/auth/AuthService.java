package com.interior.estimator.modules.auth;

import com.interior.estimator.modules.auth.dto.AuthDto;
import com.interior.estimator.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        log.info("Attempting login for user: {}", request.getUsername());
        AppUser user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> {
                    log.warn("Login failed for user {}: User not found.", request.getUsername());
                    return new IllegalArgumentException("Invalid username or password");
                });

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            log.warn("Login failed for user {}: Incorrect password.", request.getUsername());
            throw new IllegalArgumentException("Invalid username or password");
        }

        String token = jwtUtils.generateToken(user);
        return new AuthDto.AuthResponse(token, user.getUsername(), user.getRole().name());
    }
}
