package com.ndqb.foodordering.aspect;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collector;
import java.util.stream.Collectors;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.core.annotation.Order;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.ndqb.foodordering.aspect.annotation.CheckPermission;
import com.ndqb.foodordering.exception.ForbiddenExcepition;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Aspect
@Component
@Slf4j
@RequiredArgsConstructor
@Order(1)
public class CheckPermissionAspect {
    @Before("@annotation(checkPermission)")
    public void check(JoinPoint joinPoint, CheckPermission checkPermission) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new ForbiddenExcepition("Vui lòng đăng nhập!");
        }

        Set<String> userAuthorities = auth.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .collect(Collectors.toSet());

        if (userAuthorities.contains("ADMIN")) {
            return;
        }

        String[] requiredPermissions = checkPermission.value();
        boolean hasPermission;

        if (checkPermission.logical() == CheckPermission.Logical.AND) {
            hasPermission = Arrays.stream(requiredPermissions)
                .allMatch(userAuthorities::contains);
        } else {
            hasPermission = Arrays.stream(requiredPermissions)
                .anyMatch(userAuthorities::contains);
        }

        if (!hasPermission) {
            log.warn("User [{}] không có quyền truy cập method: {}. Quyền yêu cầu: {}",
                auth.getName(), joinPoint.getSignature().getName(),
                Arrays.toString(requiredPermissions)
            );
            throw new ForbiddenExcepition("Bạn không có quyền thực hiện thao tác này");
        }
    }
}
