package com.exe.itsharing.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.exe.itsharing.enums.entity.Permission;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {
    private final String[] ALL_ALLOWED = {
        Urls.HOME, 
        Urls.LOGIN + "/**", 
        Urls.API + Urls.LOGIN + "/**", 
        Urls.API + Urls.AUTH + "/**",
        Urls.API + Urls.PAYOS + "/**",
        Urls.API + Urls.PAYOS_WEBHOOK + "/**",
        Urls.API + Urls.BANK + "/**",
        Urls.API + Urls.CATEGORY_SKILL + "/**",
        Urls.API + Urls.FORUM + "/**",
        Urls.API + Urls.PUBLIC_STATS + "/**",
    };

    private final String[] LOGGED_IN_ALLOWED = {
        Urls.LOGOUT, 
        Urls.API + Urls.LOGOUT, 
        Urls.API + Urls.AUTH + "/me", 
        Urls.API + Urls.NOTIFICATION + "/**", 
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthenticationFilter jwtAuthenticationFilter) {
        http
            // Stateless: xác thực bằng JWT thay vì session
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .csrf(csrf -> csrf.disable())
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
            .authorizeHttpRequests(i -> i
                // phạm vi toàn bộ quyền 
                    .requestMatchers(Urls.HOME).permitAll()
                    .requestMatchers(ALL_ALLOWED).permitAll()
                    .requestMatchers(Urls.WS + "/**").permitAll()
                    .requestMatchers(Urls.MEMBER + "/**", Urls.API + Urls.MEMBER + "/**").permitAll()

                // ảnh đại diện / bìa công khai (không cần đăng nhập)
                    .requestMatchers(
                            Urls.USER + "/avatar/*", Urls.USER + "/banner/*",
                            Urls.API + Urls.USER + "/avatar/*", Urls.API + Urls.USER + "/banner/*"
                    ).permitAll()

                // phạm vi quyền cho người dùng đã đăng nhập
                    .requestMatchers(LOGGED_IN_ALLOWED).authenticated()
                    .requestMatchers(Urls.MEMBERSHIP + "/**", Urls.API + Urls.MEMBERSHIP + "/**").authenticated()
                    .requestMatchers(HttpMethod.PUT, Urls.API + Urls.MEMBERSHIP + "/users/**").hasAuthority(Permission.MEMBERSHIP.name())
                    .requestMatchers(Urls.USER + "/**", Urls.API + Urls.USER + "/**").authenticated()
                    // Đánh giá thành viên: xem danh sách + tạo đánh giá đều cần đăng nhập
                    // (quyền tạo đánh giá của quản trị được kiểm tra trong MemberReviewService)
                    .requestMatchers(Urls.MEMBER_REVIEW + "/**", Urls.API + Urls.MEMBER_REVIEW + "/**").authenticated()
                    .requestMatchers(Urls.CONVERSATION + "/**", Urls.API + Urls.CONVERSATION + "/**").authenticated()
                    .requestMatchers(Urls.PROJECT + "/**", Urls.API + Urls.PROJECT + "/**").authenticated()
                    .requestMatchers(Urls.RESOURCE + "/**", Urls.API + Urls.RESOURCE + "/**").hasAuthority(Permission.RESOURCE.name())

                // phạm vi quản trị viên
                    .requestMatchers(HttpMethod.GET, Urls.API + Urls.ADMIN_NOTIFICATION).permitAll()
                    .requestMatchers(HttpMethod.POST, Urls.API + Urls.ADMIN_NOTIFICATION).hasAuthority(Permission.ADMIN_NOTIFICATION.name())
                    .requestMatchers(Urls.ROLE_PERMISSION + "/**", Urls.API + Urls.ROLE_PERMISSION + "/**").hasAuthority(Permission.ROLE_PERMISSION.name())
                    .requestMatchers(Urls.SETTING + "/**", Urls.API + Urls.SETTING + "/**").hasAuthority(Permission.SETTING.name())
                    .requestMatchers(Urls.USER_MANAGEMENT + "/**", Urls.API + Urls.USER_MANAGEMENT + "/**").hasAuthority(Permission.USER_MANAGEMENT.name())

                // phạm vi quyền cho người điều hành
                    .requestMatchers(HttpMethod.POST, Urls.TRADE_POST + "/approve/**", Urls.API + Urls.TRADE_POST + "/approve/**").hasAuthority(Permission.TRADE_POST_APPROVE.name())
                    // Xem danh sách bài đăng chờ duyệt (Moderator)
                    .requestMatchers(HttpMethod.GET, Urls.API + Urls.TRADE_POST + "/moderation/**").hasAuthority(Permission.TRADE_POST_APPROVE.name())

                // báo cáo nội dung (Report): thành viên đăng nhập tạo; Moderator/Admin xử lý (kiểm tra vai trò tại controller)
                    .requestMatchers(Urls.REPORT + "/**", Urls.API + Urls.REPORT + "/**").authenticated()
                    .requestMatchers(Urls.SANCTION + "/**", Urls.API + Urls.SANCTION + "/**").authenticated()
                    .requestMatchers(Urls.STATS + "/**", Urls.API + Urls.STATS + "/**").authenticated()

                // phạm vi quyền cho thành viên
                    .requestMatchers(HttpMethod.POST, Urls.APPLICATION + "/**", Urls.API + Urls.APPLICATION + "/**").hasAuthority(Permission.APPLICATION.name())
                    .requestMatchers(HttpMethod.POST, Urls.TRADE_POST + "/**", Urls.API + Urls.TRADE_POST + "/**").hasAuthority(Permission.TRADE_POST_CREATE.name())
                    .requestMatchers(HttpMethod.GET, Urls.TRADE_POST + "/**", Urls.API + Urls.TRADE_POST + "/**").permitAll()
                    .requestMatchers(HttpMethod.PUT, Urls.TRADE_POST + "/**", Urls.API + Urls.TRADE_POST + "/**").hasAuthority(Permission.TRADE_POST_UPDATE.name())
                    .requestMatchers(HttpMethod.DELETE, Urls.TRADE_POST + "/**", Urls.API + Urls.TRADE_POST + "/**").hasAuthority(Permission.TRADE_POST_DELETE.name())

                    .requestMatchers(Urls.APPLICATION + "/**", Urls.API + Urls.APPLICATION + "/**").hasAuthority(Permission.APPLICATION.name())
                    .requestMatchers(Urls.TASK + "/**", Urls.API + Urls.TASK + "/**").hasAuthority(Permission.TASK.name())
                    .requestMatchers(Urls.EVIDENCE + "/**", Urls.API + Urls.EVIDENCE + "/**").hasAuthority(Permission.EVIDENCE.name())
                    .requestMatchers(Urls.RESOURCE + "/**", Urls.API + Urls.RESOURCE + "/**").hasAuthority(Permission.RESOURCE.name())
                    .requestMatchers(Urls.FILE_STORAGE + "/**", Urls.API + Urls.FILE_STORAGE + "/**").hasAuthority(Permission.FILE_STORAGE.name())
                    .requestMatchers(Urls.FORUM + "/**", Urls.API + Urls.FORUM + "/**").authenticated()


                    .anyRequest().authenticated()
            )
            // xử lí các ngoại lệ còn lại
            .exceptionHandling(i -> i
                    // Thay vì redirect đến /login, trả về mã 401 Unauthorized
                    .authenticationEntryPoint((request, response, authException) -> {
                        response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized");
                    })
            );

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    // public AuthenticationFailureHandler oauth2FailureHandler() {
    //     return (request, response, exception) -> {

    //         response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    //         response.setContentType("application/json;charset=UTF-8");
    //         JSONObject json = new JSONObject();

    //         if (exception instanceof OAuth2AuthenticationException authEx) {
    //             String error = authEx.getError().getErrorCode();
    //             if (error.equals("account_disabled")) {
    //                 json.put("error", "tài khoản đã bị vô hiệu hóa");
    //             } else {
    //                 json.put("error", error);
    //             }
    //         } else {
    //             json.put("error", exception.getMessage());
    //         }
    //         response.getWriter().write(json.toString());
    //     };
    // }
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();

    configuration.setAllowedOrigins(List.of(
        "https://it-sharing-jbwdcnhha-liu2k5.vercel.app/"
    ));

    configuration.setAllowedMethods(List.of(
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ));

    configuration.setAllowedHeaders(List.of("*"));

    configuration.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source =
        new UrlBasedCorsConfigurationSource();

    source.registerCorsConfiguration("/**", configuration);

    return source;
}
}
