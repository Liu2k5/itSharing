package com.exe.itsharing.repository.membership;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.exe.itsharing.entity.membership.MembershipOrder;
import com.exe.itsharing.enums.MembershipOrderStatus;

@Repository
public interface MembershipOrderRepository extends JpaRepository<MembershipOrder, Long> {

    Optional<MembershipOrder> findByOrderCode(Long orderCode);

    boolean existsByOrderCode(Long orderCode);

    List<MembershipOrder> findByUsernameOrderByIdDesc(String username);

    List<MembershipOrder> findByStatusOrderByIdAsc(MembershipOrderStatus status);

    List<MembershipOrder> findByUsernameAndStatusOrderByIdDesc(String username, MembershipOrderStatus status);

    /** Đơn đang chờ thanh toán của một người dùng cho một gói cụ thể (tránh tạo trùng). */
    Optional<MembershipOrder> findFirstByUsernameAndMembershipPackageAndStatusOrderByIdDesc(
            String username, com.exe.itsharing.enums.entity.MembershipPackage membershipPackage,
            MembershipOrderStatus status);

    /** Đơn PENDING đã quá hạn thanh toán (dùng cho job dọn đơn cũ). */
    List<MembershipOrder> findByStatusAndCreatedAtBefore(MembershipOrderStatus status, LocalDateTime before);

    long countByStatus(MembershipOrderStatus status);
}
