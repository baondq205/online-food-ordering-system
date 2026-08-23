package com.ndqb.foodordering.aspect;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.core.annotation.Order;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.ndqb.foodordering.aspect.annotation.CheckOwner;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.exception.UserNotFoundException;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Aspect
@Component
@Slf4j
@RequiredArgsConstructor
@Order(2)
public class CheckOwnerAspect {
    private final UserRepository userRepository;

    @Before("@annotation(checkOwner)")
    public void check(JoinPoint joinPoint, CheckOwner checkOwner) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated()) {
            throw new ForbiddenExcepition("Vui lòng đăng nhập!");
        }
        
        if (checkOwner.allowAdmin()) {
            boolean isAdmin = auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ADMIN") || a.getAuthority().equals("ROLE_ADMIN"));
            if (isAdmin)
                return;
        }

        String currentUsername = auth.getName();
        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Không tìm thấy tài khoản người dùng"));
        
        Long targetUserId = extractTargetUserId(joinPoint, checkOwner.userIdParam());

        if (currentUser.getId() != targetUserId) {
            throw new ForbiddenExcepition("Bạn chỉ có quyền xem thông tin tài khoản của mình");
        }
    }

    private Long extractTargetUserId(JoinPoint joinPoint, String paramName) {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();

        String[] parameterNames = signature.getParameterNames();

        Object[] args = joinPoint.getArgs();

        if (parameterNames != null) {
            for (int i = 0; i < parameterNames.length; i++) {
                if (parameterNames[i].equals(paramName)) {
                    Object arg = args[i];
                    return (Long) arg;
                }
            }
        }
        throw new IllegalArgumentException("Không tìm thấy tham số '"
                + paramName + "' trong method: "
                + joinPoint.getSignature().getName());
    }
}
