package com.ndqb.foodordering.filter;

import com.ndqb.foodordering.utils.JwtUtils;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@Slf4j
public class JwtFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        System.out.println("URI: " + httpRequest.getRequestURI());
        System.out.println("Auth header: " + httpRequest.getHeader("Authorization"));
        if (httpRequest.getRequestURI().startsWith(String.format("%s/api/secure", httpRequest.getContextPath())) == true) {

            String header = httpRequest.getHeader("Authorization");

            if (header == null || !header.startsWith("Bearer ")) {
                ((HttpServletResponse) response).sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing or invalid Authorization header.");
                return;
            } else {
                String token = header.substring(7);

                try {
                    String username = JwtUtils.validateTokenAndGetUsername(token);
                    if (username != null) {
                        System.out.println("@@@@@@@@@@valid token@@@@@@@@@@@@@@@@");
                        httpRequest.setAttribute("username", username);
                        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(username, null, null);
                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        try {
                            System.out.println("@@@@@@@@@@valid token - 2@@@@@@@@@@@@@@@@");
                            chain.doFilter(request, response);
                            System.out.println("@@@@@@@@@@valid token - 3@@@@@@@@@@@@@@@@");
                        } catch (Exception e) {
                            System.out.println("Lỗi xảy ra tại Filter Chain: " + e.getMessage());
                            e.printStackTrace();
                        }
                        return;
                    }
                } catch (Exception e) {
                    // Log lỗi
                }
            }

            ((HttpServletResponse) response).sendError(HttpServletResponse.SC_UNAUTHORIZED,
                    "Token không hợp lệ hoặc hết hạn");
            return;
        }

        chain.doFilter(request, response);
    }
}
