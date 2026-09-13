package com.exe.itsharing.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.event.OverdueTaskEvent;
import com.exe.itsharing.repository.task.TaskRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe sự kiện Task quá hạn / sắp đến hạn và tạo Notification
 * cho người được giao hoàn thành công việc (bên tham gia thực hiện).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class OverdueTaskListener {

    private final TradeRepository tradeRepository;
    private final TaskRepository taskRepository;
    private final NotificationService notificationService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOverdueTask(OverdueTaskEvent event) {
        Trade trade = tradeRepository.findById(event.tradeId()).orElse(null);
        if (trade == null || trade.getTradePost() == null) {
            return;
        }
        TradePost tradePost = trade.getTradePost();
        Task task = taskRepository.findByTrade_Id(event.tradeId()).orElse(null);
        if (task == null) {
            return;
        }

        // Người cần hoàn thành công việc = bên tham gia thực hiện (participant)
        User assignee = tradePost.getPostType() == TradePostType.REQUEST ? trade.getToUser() : trade.getFromUser();
        if (assignee == null) {
            return;
        }

        String title = tradePost.getTitle() != null ? tradePost.getTitle() : "bài đăng";
        String taskDesc = task.getDescription() != null ? task.getDescription() : "công việc";
        String content = event.overdue()
                ? String.format("Công việc \"%s\" trong bài đăng \"%s\" đã quá hạn và chưa được hoàn thành.", taskDesc, title)
                : String.format("Công việc \"%s\" trong bài đăng \"%s\" sắp đến hạn. Hãy hoàn thành trước deadline!", taskDesc, title);

        // Tránh tạo trùng thông báo mỗi lần job định kỳ chạy
        if (notificationService.existsByUsernameAndContent(assignee.getUsername(), content)) {
            return;
        }

        notificationService.createInNewTransaction(assignee.getUsername(), content, NotificationUrl.TASK.getPath(), String.valueOf(event.tradePostId()));
        log.info("Đã tạo thông báo task {} cho {}", event.overdue() ? "quá hạn" : "sắp đến hạn", assignee.getUsername());
    }
}

