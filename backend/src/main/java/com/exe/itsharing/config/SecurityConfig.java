package com.exe.itsharing.config;

import org.json.JSONObject;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;

import com.exe.itsharing.enums.PermissionEnum;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {
    private final String HOME_URL = "/";
    private final String[] ALL_ALLOWED = {"/", "/login/**", "/api/auth/**"};
    // private final String[] ADMIN_ALLOWED = {"/admin/**", "/api/admin/**"};
    // private final String[] MODERATOR_ALLOWED = {"/moderator/**", "/api/moderator/**"};
    // private final String[] MEMBER_ALLOWED = {"/member/**", "/api/member/**"};
    private final String[] LOGGED_IN_ALLOWED = {"/logout", "/api/auth/user", "/api/notification/**", "/api/dashboard/**"};

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http
            .formLogin(i -> i
                .loginPage("/login")
                .usernameParameter("username")
                .failureHandler(loginFailureHandler())
                .successHandler((request, response, authentication) -> {
                    response.setStatus(HttpServletResponse.SC_OK);
                    response.getWriter().write("{\"message\": \"Login successful\"}");
                })
            )
            // quy định địa chỉ api để thực hiện đăng xuất và các công việc cần làm để đăng xuất
            .logout(logout -> logout
                    .logoutUrl("/logout") // Đường dẫn gọi logout
                    .logoutSuccessHandler((request, response, authentication) -> {
                        response.setStatus(HttpServletResponse.SC_OK);
                        response.getWriter().write("{\"message\": \"Logged out successfully\"}");
                    })
                    .invalidateHttpSession(true) // Xóa Session
                    .clearAuthentication(true)   // Xóa thông tin xác thực
                    .deleteCookies("JSESSIONID") // Xóa Cookie trình duyệt
            )
            .authorizeHttpRequests(i -> i
                    .requestMatchers(HOME_URL).permitAll()
                    .requestMatchers(ALL_ALLOWED).permitAll()
                    .requestMatchers(LOGGED_IN_ALLOWED).authenticated()
                    .requestMatchers("/role/**", "/api/role/**").hasAuthority(PermissionEnum.ROLE.name())
                    .requestMatchers("/setting/**", "/api/setting/**").hasAuthority(PermissionEnum.SETTING.name())

                    .requestMatchers(HttpMethod.POST, "/trade-post/approve/**", "/api/trade-post/approve/**").hasAuthority(PermissionEnum.TRADE_POST_APPROVE.name())

                    .requestMatchers(HttpMethod.POST, "/trade-post/**", "/api/trade-post/**").hasAuthority(PermissionEnum.TRADE_POST_CREATE.name())
                    .requestMatchers(HttpMethod.GET, "/trade-post/**", "/api/trade-post/**").permitAll()
                    .requestMatchers(HttpMethod.PUT, "/trade-post/**", "/api/trade-post/**").hasAuthority(PermissionEnum.TRADE_POST_UPDATE.name())
                    .requestMatchers(HttpMethod.DELETE, "/trade-post/**", "/api/trade-post/**").hasAuthority(PermissionEnum.TRADE_POST_DELETE.name())
                    .requestMatchers(HttpMethod.POST, "/trade-post/apply/**", "/api/trade-post/apply/**").hasAuthority(PermissionEnum.TRADE_POST_APPLY.name())
                    .requestMatchers("/task-manage/**", "/api/task-manage/**").hasAuthority(PermissionEnum.TASK.name())
                    .requestMatchers("/resource/**", "/api/resource/**").hasAuthority(PermissionEnum.RESOURCE_DOWNLOAD.name())

                    .requestMatchers("/dashboard/**", "/api/dashboard/**").hasAuthority(PermissionEnum.DASHBOARD_VIEW.name())

                    .anyRequest().authenticated()
            )
            // cấu hình CSRF, bỏ qua kiểm tra CSRF cho endpoint "/webhook" để cho phép các yêu cầu từ bên ngoài mà không cần token CSRF.
            .csrf(csrf -> csrf.disable())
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

    // handler xử lí lỗi đăng nhập với JSON response thay vì redirect đến trang lỗi
    public AuthenticationFailureHandler loginFailureHandler() {
        return (request, response, exception) -> {
            System.out.println("Đăng nhập thất bại. Lý do: " + exception.getMessage());
            // thay vì chuyển hướng đến trang lỗi, trả về JSON với mã lỗi và thông điệp lỗi
            // giá trị SC_UNAUTHORIZED (401) được quy định sẵn làm mã trạng thái HTTP
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            // tạo một đối tượng cho JSON để chứa thông tin lỗi
            JSONObject json = new JSONObject();

            if (exception instanceof BadCredentialsException
                    || exception instanceof UsernameNotFoundException) {
                json.put("error", "tên đăng nhập hoặc mật khẩu không đúng");
            } else if (exception instanceof DisabledException) {
                json.put("error", "tài khoản đã bị vô hiệu hóa");
            } else {
                json.put("error", exception.getMessage());
            }
            // gửi JSON về phía client
            response.getWriter().write(json.toString());
        };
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
}
