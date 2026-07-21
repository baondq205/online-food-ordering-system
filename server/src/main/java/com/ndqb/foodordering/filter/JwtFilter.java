package com.ndqb.foodordering.filter;

import com.ndqb.foodordering.pojo.Permission;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.UserRepository;
import com.ndqb.foodordering.utils.JwtUtils;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;
import java.util.stream.Collectors;

@Component
@Slf4j
@RequiredArgsConstructor
public class JwtFilter implements Filter {

    private final UserRepository userRepository;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        boolean isSecureApi = httpRequest.getRequestURI()
                .startsWith(httpRequest.getContextPath() + "/api/secure");

        if (isSecureApi) {
            String header = httpRequest.getHeader("Authorization");

            if (header == null || !header.startsWith("Bearer ")) {
                httpResponse.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Missing or invalid Authorization header"
                );
                return;
            }

            String token = header.substring(7);

            try {
                String username =
                        JwtUtils.validateTokenAndGetUsername(token);

                if (username == null) {
                    httpResponse.sendError(
                            HttpServletResponse.SC_UNAUTHORIZED,
                            "Token is invalid or expired"
                    );
                    return;
                }
                
                User user = userRepository
                        .findByUsernameWithPermissions(username)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

                if (!Boolean.TRUE.equals(user.getIsActive())) {
                    httpResponse.sendError(
                            HttpServletResponse.SC_UNAUTHORIZED,
                            "User is inactive"
                    );
                    return;
                }

                Set<SimpleGrantedAuthority> authorities =
                        user.getRoles()
                                .stream()
                                .flatMap(role ->
                                        role.getPermissions().stream())
                                .map(Permission::getPermissionName)
                                .map(SimpleGrantedAuthority::new)
                                .collect(Collectors.toSet());

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                user.getUsername(),
                                null,
                                authorities
                        );

                SecurityContextHolder.getContext().setAuthentication(authentication);

                httpRequest.setAttribute("username", username);

            } catch (Exception e) {
                SecurityContextHolder.clearContext();

                httpResponse.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Token is invalid or expired"
                );
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
