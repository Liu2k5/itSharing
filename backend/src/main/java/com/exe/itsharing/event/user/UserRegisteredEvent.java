package com.exe.itsharing.event.user;

/**
 * Phát ra ngay sau khi một tài khoản ĐĂNG KÝ THÀNH CÔNG (trong {@code UserService.register}).
 *
 * <p>Lý do dùng event thay vì gọi trực tiếp: {@code NotificationService} đã inject
 * {@code UserService}, nên nếu {@code UserService} inject ngược lại {@code NotificationService}
 * sẽ tạo vòng lặp bean (BeanCurrentlyInCreationException) làm ứng dụng không khởi động được.
 * {@code UserWelcomeListener} lắng nghe event này ở pha AFTER_COMMIT để tạo thông báo chào mừng.
 *
 * @param username tên đăng nhập vừa tạo
 * @param fullname họ tên (có thể null/rỗng)
 */
public record UserRegisteredEvent(String username, String fullname) {
}
