package com.exe.itsharing.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.event.TradeBusinessStepChangedEvent;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe các sự kiện thay đổi luồng nghiệp vụ trade và tự động
 * tạo Notification cho bên còn lại (bên cần hành động / bên bị ảnh hưởng).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TradeNotificationListener {

    private final TradeRepository tradeRepository;
    private final TradePostRepository tradePostRepository;
    private final NotificationService notificationService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTradeBusinessStepChanged(TradeBusinessStepChangedEvent event) {
        Trade trade = tradeRepository.findById(event.getTradeId()).orElse(null);
        if (trade == null) {
            return;
        }
        TradePost tradePost = tradePostRepository.findById(event.getTradePostId()).orElse(null);
        if (tradePost == null) {
            return;
        }

        String actor = event.getActorUsername();
        // Người nhận thông báo là bên còn lại trong trade (bên cần phản hồi / bị ảnh hưởng)
        String target = actor != null && actor.equals(trade.getFromUser().getUsername())
                ? trade.getToUser().getUsername()
                : trade.getFromUser().getUsername();
        if (target == null || target.equals(actor)) {
            return;
        }

        String title = tradePost.getTitle() != null ? tradePost.getTitle() : "bài đăng";
        String content = buildMessage(event.getAction(), title);
        // relatedId = tradePostId để frontend điều hướng tới trang chi tiết bài đăng
        notificationService.create(target, content, NotificationUrl.TRADE_POST.getPath(), String.valueOf(event.getTradePostId()));
        log.info("Đã tạo notification cho {} (action={}, postId={})", target, event.getAction(), event.getTradePostId());
    }

    private String buildMessage(TradeBusinessAction action, String postTitle) {
        switch (action) {
            case SEND_APPLICATION:
                return "Có đơn ứng tuyển mới cho bài đăng \"" + postTitle + "\"";
            case APPROVE_APPLICATION:
                return "Đơn ứng tuyển của bạn vào \"" + postTitle + "\" đã được duyệt";
            case REJECT_APPLICATION:
                return "Đơn ứng tuyển của bạn vào \"" + postTitle + "\" đã bị từ chối";
            case SEND_TASK:
                return "Có công việc mới trong giao dịch \"" + postTitle + "\"";
            case APPROVE_TASK:
                return "Công việc của bạn trong \"" + postTitle + "\" đã được duyệt";
            case REJECT_TASK:
                return "Công việc của bạn trong \"" + postTitle + "\" đã bị từ chối";
            case SEND_EVIDENCE:
                return "Có bằng chứng hoàn thành mới cho \"" + postTitle + "\"";
            case APPROVE_EVIDENCE:
                return "Bằng chứng của bạn đã được duyệt — giao dịch \"" + postTitle + "\" đã hoàn thành";
            case REJECT_EVIDENCE:
                return "Bằng chứng của bạn trong \"" + postTitle + "\" đã bị từ chối";
            default:
                return "Có cập nhật mới cho bài đăng \"" + postTitle + "\"";
        }
    }
}
