package com.exe.itsharing.service.trade;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradeDto;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.RolePermission;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;
import com.exe.itsharing.event.trade.TradeBusinessStepChangedEvent;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.payment.PaymentService;
import com.exe.itsharing.service.user.MembershipService;
import com.exe.itsharing.service.user.RolePermissionService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TradeService implements DtoMapping<Trade, TradeDto> {
    private final TradeRepository tradeRepository;
    private final UserService userService;
    private final ValidationUtils validationUtils;
    private final TradeBusinessService tradeBusinessService;
    private final TradePostRepository tradePostRepository;
    private final UserRepository userRepository;
    private final SafeUtils safeUtils;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final PaymentService paymentService;
    private final BillService billService;
    private final MembershipService membershipService;
    private final RolePermissionService rolePermissionService;

    @Override
    @Transactional
    public TradeDto toDto(Trade entity) {
        if (entity == null) {
            return null;
        }
        return TradeDto.builder()
                .id(entity.getId())
                .tradePostId(entity.getTradePost().getId())
                .fromUsername(entity.getFromUser().getUsername())
                .toUsername(entity.getToUser().getUsername())
                .businessStep(entity.getBusinessStep())
                .build();
    }

    @Override
    public Trade toEntity(TradeDto dto) {
        if (dto == null) {
            return null;
        }

        User fromUser = userService.findById(dto.getFromUsername());
        User toUser = userService.findById(dto.getToUsername());
        TradePost tradePost = tradePostRepository.findById(dto.getTradePostId()).orElse(null);

        return Trade.builder()
                .id(dto.getId())
                .tradePost(tradePost)
                .fromUser(fromUser)
                .toUser(toUser)
                .businessStep(dto.getBusinessStep())
                .build();
    }

    /**
     * Khởi tạo một vài giao dịch (Trade) mẫu cho các bài đăng trao đổi đã seed,
     * để thanh tiến độ (applicationCount / applicationLimit) hiển thị có dữ liệu.
     */
    @Transactional
    public void init() {
        if (tradeRepository.count() > 0) {
            return;
        }
        User member = userService.findById("member");
        User member2 = userService.findById("member2");
        User member3 = userService.findById("member3");
        User moderator = userService.findById("moderator");
        if (member == null || member2 == null || member3 == null || moderator == null) {
            log.warn("TradeService.init: chưa có đủ user mẫu, bỏ qua tạo giao dịch mẫu.");
            return;
        }

        // Mỗi cặp là (fromUser, toUser). Quy ước: REQUEST có from = chủ bài đăng,
        // OFFER có to = chủ bài đăng (giống createIfYetAndReturn).
        seedTradesFor(TradePostType.REQUEST, TradeType.SURVEY,
                new User[][]{{member, member2}, {member, member3}, {member, moderator}});
        seedTradesFor(TradePostType.OFFER, TradeType.SURVEY,
                new User[][]{{member, member2}, {member3, member2}});
        seedTradesFor(TradePostType.REQUEST, TradeType.RESOURCE,
                new User[][]{{member, member2}, {member, moderator}});
        seedTradesFor(TradePostType.OFFER, TradeType.RESOURCE,
                new User[][]{{member, member2}, {member3, member2}, {moderator, member2}});
        seedTradesFor(TradePostType.REQUEST, TradeType.SUPPORT,
                new User[][]{{member, member2}});
        seedTradesFor(TradePostType.OFFER, TradeType.SUPPORT,
                new User[][]{{member, moderator}});
        seedTradesFor(TradePostType.REQUEST, TradeType.CONSULTATION,
                new User[][]{{member2, member}});
        seedTradesFor(TradePostType.OFFER, TradeType.CONSULTATION,
                new User[][]{{member, moderator}});
        seedTradesFor(TradePostType.REQUEST, TradeType.COLLABORATION,
                new User[][]{{member, member3}});
        seedTradesFor(TradePostType.OFFER, TradeType.COLLABORATION,
                new User[][]{{member, member2}});

        log.info("TradeService.init: đã tạo giao dịch mẫu cho các bài đăng trao đổi.");
    }

    public boolean existsById(Long tradeId) {
        if (tradeId == null) {
            return false;
        }
        return tradeRepository.existsById(tradeId);
    }

    public Trade findById(Long tradeId) {
        if (tradeId == null) {
            return null;
        }
        return tradeRepository.findById(tradeId).orElse(null);
    }

    @Transactional
    public void save(Trade trade) {
        validationUtils.checkNotNull(trade, "Trade");
        try {
            tradeRepository.save(trade);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi lưu giao dịch: " + e.getMessage(), e);
        }
    }

    @Transactional
    public Trade createIfYetAndReturn(Long tradePostId, Principal principal) {
        TradePost tradePost = validationUtils.checkExists(
                tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);

        String postUser = tradePost.getUser().getUsername();
        String principalUsername = principal.getName();
        TradePostType postType = tradePost.getPostType();

        String fromUsername = postType == TradePostType.REQUEST ? postUser : principalUsername;
        String toUsername = postType == TradePostType.REQUEST ? principalUsername : postUser;

        Trade existingTrade = tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(tradePostId, fromUsername, toUsername).orElse(null);
        if (existingTrade != null) {
            return existingTrade;
        }
        
        User fromUser = validationUtils.checkExists(
                fromUsername, userRepository, "Không tìm thấy người dùng: " + fromUsername);
        User toUser = validationUtils.checkExists(
                toUsername, userRepository, "Không tìm thấy người dùng: " + toUsername);

        // Hạn mức theo gói: số GIAO DỊCH ĐANG THỰC HIỆN mà bên tạo (principal) được phép có cùng lúc
        membershipService.checkActiveTransactions(principalUsername);

        TradeBusinessStep businessStep = TradeBusinessStep.NEW;
        // Ghi nhận giá giao dịch = giá niêm yết của bài đăng (sẽ được chốt lại theo đơn khi duyệt)
        Long amount = tradePost.getPrice();
        Trade trade = Trade.builder()
                .tradePost(tradePost)
                .fromUser(fromUser)
                .toUser(toUser)
                .businessStep(businessStep)
                .price(amount)
                .createdAt(java.time.LocalDateTime.now())
                .build();
        try {
            tradeRepository.save(trade);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo giao dịch cho bài đăng #" + tradePostId + ": " + e.getMessage(), e);
        }

        return trade;
    }

    @Transactional
    public void updateTradeBusinessStep(Long tradePostId, Long tradeId, TradeBusinessAction action, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(tradePostId, "tradePostId");
        validationUtils.checkNotNull(tradeId, "tradeId");

        log.error("Updating trade business step for postId: {}, action: {}, principal: {}", tradePostId, action, principal.getName());

        log.error("got tradeId: {}", tradeId);
        Trade trade = validationUtils.checkNotNull(
                tradeRepository.findById(tradeId).orElse(null),
                "Không tìm thấy giao dịch: " + tradeId + ". need to call createIfYetReturn first.");

        TradeBusinessStep nextStep = tradeBusinessService.getNextBusinessStep(tradePostId, trade.getId(), action, principal);
        
        validationUtils.checkNotNull(nextStep, "Thao tác không hợp lệ hoặc không được phép: " + action);

        // Chuyển khoản chạy SONG SONG luồng nghiệp vụ: khi trade bước vào COMPLETION_PENDING
        // (bên cung cấp đã nộp sản phẩm/bằng chứng, đang chờ duyệt lần cuối), hệ thống sinh ngay
        // Payment PENDING kèm QR để bên trả (fromUser) chuyển khoản trực tiếp tới NH người nhận (toUser).
        if (nextStep == TradeBusinessStep.COMPLETION_PENDING) {
            try {
                paymentService.createForCompletedTrade(trade);
            } catch (Exception e) {
                // Không chặn luồng: log cảnh báo nếu người nhận chưa có tài khoản ngân hàng
                log.warn("updateTradeBusinessStep: chưa tạo được Payment song song cho trade #{}: {}", tradeId, e.getMessage());
            }
        }

        // GATE: chỉ cho phép chuyển sang COMPLETION khi việc chuyển khoản đã nhận được phản hồi
        // thành công từ BÊN NHẬN (Payment PAID). Trade có giá tiền mà chưa PAID sẽ bị chặn.
        if (nextStep == TradeBusinessStep.COMPLETION) {
            boolean needPayment = trade.getPrice() != null && trade.getPrice() > 0;
            // Nếu trade đang ở COMPLETION_PENDING từ dữ liệu cũ mà chưa có Payment, tạo bổ sung
            if (needPayment && !paymentService.existsForTrade(trade.getId())) {
                try {
                    paymentService.createForCompletedTrade(trade);
                } catch (Exception e) {
                    log.warn("updateTradeBusinessStep: chưa tạo được Payment bổ sung cho trade #{}: {}", tradeId, e.getMessage());
                }
            }
            boolean paid = !needPayment || paymentService.isPaid(trade.getId());
            if (!paid) {
                throw new IllegalArgumentException(
                        "Chưa thể hoàn tất giao dịch: bên nhận tiền chưa xác nhận đã nhận chuyển khoản (Payment chưa PAID).");
            }
        }

        trade.setBusinessStep(nextStep);

        try {
            // Khi hoàn tất (COMPLETION): tạo hóa đơn (Bill) thật, kèm bản sao NH + số TK người nhận.
            if (nextStep == TradeBusinessStep.COMPLETION) {
                try {
                    billService.createForCompletedTrade(trade);
                } catch (Exception e) {
                    log.warn("updateTradeBusinessStep: chưa tạo được Bill cho trade #{}: {}", tradeId, e.getMessage());
                }
            }

            tradeRepository.save(trade);

            // Phát sự kiện để listener tạo Notification tương ứng với mỗi cập nhật luồng nghiệp vụ
            applicationEventPublisher.publishEvent(
                    new TradeBusinessStepChangedEvent(tradePostId, trade.getId(), action, nextStep, principal.getName()));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật bước nghiệp vụ của giao dịch #" + tradeId + ": " + e.getMessage(), e);
        }
    }

    public List<TradeBusinessAction> getPermittedActions(Long tradePostId, Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        User currentUser = validationUtils.checkExists(
                principal.getName(), userRepository, "Không tìm thấy người dùng: " + principal.getName());
        List<Permission> permissions = currentUser.getRole().stream()
                .map(role -> rolePermissionService.findByRole(role))
                .flatMap(List::stream)
                .map(rolePermission -> rolePermission.getPermission())
                .toList();

        TradePost tradePost = validationUtils.checkExists(
                tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        List<TradeBusinessAction> actions = new ArrayList<>(
            tradeBusinessService.getAvailableActions(tradePostId, tradeId, principal)
        );
        if (!safeUtils.orGet(tradePost.getApproved(), Boolean.FALSE)) {
            // Bài đăng chưa được duyệt → không cho phép bất kỳ hành động nào
            actions = List.of();
        } else
        if (safeUtils.orGet(tradePost.getClosed(), Boolean.TRUE)) {
            // Bài đăng đã đóng - không cho phép hành động tạo mới nào (trạng thái bắt đầu là TradeBusinessStep.NEW)
            actions.removeIf(action -> {
                TradeBusinessStep step = tradeBusinessService.nextStepIfPresent(
                        tradePost.getPostType(), tradePost.getType(),
                        TradeBusinessStep.NEW, action);
                return step != null;
            });
        } else
        if (!permissions.contains(Permission.APPLICATION)) {
            actions.remove(TradeBusinessAction.SEND_APPLICATION);
            actions.remove(TradeBusinessAction.APPROVE_APPLICATION);
        } else
        if (!permissions.contains(Permission.TASK)) {
            actions.remove(TradeBusinessAction.SEND_TASK);
            actions.remove(TradeBusinessAction.APPROVE_TASK);
        } else
        if (!permissions.contains(Permission.EVIDENCE)) {
            actions.remove(TradeBusinessAction.SEND_EVIDENCE);
            actions.remove(TradeBusinessAction.APPROVE_EVIDENCE);
        } else
        if (actions.contains(TradeBusinessAction.SEND_APPLICATION)) {
                // người tương tác nộp đơn: Kiểm tra xem còn lượt ứng tuyển hay không
                if (tradePost.getClosed() || !validationUtils.hasMoreInteractions(tradePostId)) {
                    actions.remove(TradeBusinessAction.SEND_APPLICATION);
                }
        } else 
        if (actions.contains(TradeBusinessAction.APPROVE_APPLICATION)) {
            // chủ bài đăng duyệt đơn: Kiểm tra xem còn lượt ứng tuyển hay không
            if (tradePost.getClosed() || !validationUtils.hasMoreInteractions(tradePostId)) {
                actions.remove(TradeBusinessAction.APPROVE_APPLICATION);
            }
        }

        // GATE thanh toán song song: nếu trade đang ở COMPLETION_PENDING và việc chuyển khoản
        // chưa được bên nhận xác nhận (chưa PAID), ẩn toàn bộ nút xử lý bằng chứng để tránh
        // hiểu nhầm rằng có thể từ chối bằng chứng trước khi hoàn tất thanh toán.
        if (tradeId != null) {
            Trade trade = tradeRepository.findById(tradeId).orElse(null);
            if (trade != null && trade.getBusinessStep() == TradeBusinessStep.COMPLETION_PENDING) {
                boolean needPayment = trade.getPrice() != null && trade.getPrice() > 0;
                // Đảm bảo Payment (QR) đã tồn tại ở COMPLETION_PENDING — nếu chưa có (dữ liệu cũ)
                // thì tạo bổ sung để bên trả có thể chuyển khoản song song.
                if (needPayment && !paymentService.existsForTrade(trade.getId())) {
                    try {
                        paymentService.createForCompletedTrade(trade);
                    } catch (Exception e) {
                        log.warn("getPermittedActions: chưa tạo được Payment bổ sung cho trade #{}: {}", tradeId, e.getMessage());
                    }
                }
                if (needPayment && !paymentService.isPaid(tradeId)) {
                        actions.removeIf(action -> {
                        TradeBusinessStep step = tradeBusinessService.nextStepIfPresent(
                            tradePost.getPostType(), tradePost.getType(),
                            trade.getBusinessStep(), action);
                        return step == TradeBusinessStep.COMPLETION
                            || action == TradeBusinessAction.REJECT_EVIDENCE;
                        });
                }
            }
        }
        return actions;
    }

    public Integer countTradesByTradePostId(Long tradePostId) {
        return tradeRepository.countByTradePost_Id(tradePostId);
    }

    /**
     * Lấy các giao dịch (Trade) của user hiện tại liên quan đến một bài đăng,
     * bao gồm cả vai trò fromUser lẫn toUser. Trả về DTO có chứa id (tradeId).
     */
    @Transactional
    public List<TradeDto> getDtosByTradePostId(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return getByTradePostId(tradePostId, principal).stream()
                .map(this::toDto)
                .toList();
    }

    public List<Trade> getByTradePostId(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        String currentUsername = principal.getName();
        TradePost post = validationUtils.checkExists(tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        String postOwnerUsername = post.getUser().getUsername();
        boolean isOwner = postOwnerUsername.equals(currentUsername);

        List<Trade> trades;
        if (isOwner) {
            trades = tradeRepository.findByTradePost_Id(tradePostId);
        } else {
            Trade unique = switch (post.getPostType()) {
                case REQUEST -> tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(tradePostId, postOwnerUsername, currentUsername).orElse(null);
                case OFFER -> tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(tradePostId, currentUsername, postOwnerUsername).orElse(null);
            };
            trades = unique != null ? List.of(unique) : new ArrayList<>();
        }

        return trades;
    }



    private void seedTradesFor(TradePostType postType, TradeType type, User[][] pairs) {
        Pageable pageable = Pageable.ofSize(1); // placeholder
        List<TradePost> posts = tradePostRepository.findByPostTypeAndTypeAndApprovedTrue(postType, type, pageable).getContent();
        if (posts.isEmpty()) {
            return;
        }
        TradePost post = posts.get(0);
        for (User[] pair : pairs) {
            tradeRepository.save(Trade.builder()
                    .tradePost(post)
                    .fromUser(pair[0])
                    .toUser(pair[1])
                    .businessStep(TradeBusinessStep.COMPLETION)
                    .price(post.getPrice())
                    .build());
        }
    }
}
