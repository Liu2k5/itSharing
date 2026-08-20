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

import com.exe.itsharing.enums.entity.Permission;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {
    private final String[] ALL_ALLOWED = {
        Urls.HOME, 
        Urls.LOGIN + "/**", 
        Urls.API + Urls.LOGIN + "/**", 
        Urls.API + Urls.AUTH + "/**",
    };

    private final String[] LOGGED_IN_ALLOWED = {
        Urls.LOGOUT, 
        Urls.API + Urls.LOGOUT, 
        Urls.API + Urls.AUTH + "/me", 
        Urls.API + Urls.NOTIFICATION + "/**", 
        Urls.API + Urls.DASHBOARD + "/**",
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http
            .formLogin(i -> i
                .loginPage(Urls.LOGIN) // Đường dẫn đến trang login
                .loginProcessingUrl(Urls.API + Urls.LOGIN) // Xử lý đăng nhập tại /api/login (qua Next.js proxy)
                .usernameParameter("username")
                .failureHandler(loginFailureHandler())
                .successHandler((request, response, authentication) -> {
                    response.setStatus(HttpServletResponse.SC_OK);
                    response.getWriter().write("{\"message\": \"Login successful\"}");
                })
            )
            // quy định địa chỉ api để thực hiện đăng xuất và các công việc cần làm để đăng xuất
            .logout(logout -> logout
                    .logoutUrl(Urls.API + Urls.LOGOUT) // Đường dẫn gọi logout qua /api/logout
                    .logoutSuccessHandler((request, response, authentication) -> {
                        response.setStatus(HttpServletResponse.SC_OK);
                        response.getWriter().write("{\"message\": \"Logged out successfully\"}");
                    })
                    .invalidateHttpSession(true) // Xóa Session
                    .clearAuthentication(true)   // Xóa thông tin xác thực
                    .deleteCookies("JSESSIONID") // Xóa Cookie trình duyệt
            )
            .authorizeHttpRequests(i -> i
                // phạm vi toàn bộ quyền 
                    .requestMatchers(Urls.HOME).permitAll()
                    .requestMatchers(ALL_ALLOWED).permitAll()
                    .requestMatchers(Urls.MEMBER + "/**", Urls.API + Urls.MEMBER + "/**").permitAll()

                // ảnh đại diện / bìa công khai (không cần đăng nhập)
                    .requestMatchers(
                            Urls.USER + "/*/avatar", Urls.USER + "/*/banner",
                            Urls.API + Urls.USER + "/*/avatar", Urls.API + Urls.USER + "/*/banner"
                    ).permitAll()

                // phạm vi quyền cho người dùng đã đăng nhập
                    .requestMatchers(LOGGED_IN_ALLOWED).authenticated()
                    .requestMatchers(Urls.USER + "/**", Urls.API + Urls.USER + "/**").authenticated()
                    .requestMatchers(Urls.DASHBOARD + "/**", Urls.API + Urls.DASHBOARD + "/**").authenticated()
                    .requestMatchers(Urls.CONVERSATION + "/**", Urls.API + Urls.CONVERSATION + "/**").authenticated()
                    .requestMatchers(Urls.PROJECT + "/**", Urls.API + Urls.PROJECT + "/**").authenticated()
                    .requestMatchers(Urls.RESOURCE + "/**", Urls.API + Urls.RESOURCE + "/**").hasAuthority(Permission.RESOURCE.name())

                // phạm vi quản trị viên
                    .requestMatchers(Urls.ROLE_PERMISSION + "/**", Urls.API + Urls.ROLE_PERMISSION + "/**").hasAuthority(Permission.ROLE_PERMISSION.name())
                    .requestMatchers(Urls.SETTING + "/**", Urls.API + Urls.SETTING + "/**").hasAuthority(Permission.SETTING.name())
                    .requestMatchers(Urls.USER_MANAGEMENT + "/**", Urls.API + Urls.USER_MANAGEMENT + "/**").hasAuthority(Permission.USER_MANAGEMENT.name())

                // phạm vi quyền cho người điều hành
                    .requestMatchers(HttpMethod.POST, Urls.TRADE_POST + "/approve/**", Urls.API + Urls.TRADE_POST + "/approve/**").hasAuthority(Permission.TRADE_POST_APPROVE.name())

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
