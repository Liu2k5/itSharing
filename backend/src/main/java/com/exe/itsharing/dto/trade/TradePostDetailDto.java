package com.exe.itsharing.dto.trade;

import java.util.List;

import com.exe.itsharing.dto.task.ApplicationDto;
import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.dto.task.TaskDto;
import com.exe.itsharing.enums.TradeBusinessStep;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TradePostDetailDto {
    private TradePostDto tradePost;
    private List<TradeParticipantDto> participants;
    private boolean isOwner;
    private String currentUsername;

    @Builder
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TradeParticipantDto {
        private String username;
        private String userFullName;
        private Long tradeId;
        private TradeBusinessStep businessStep;
        private ApplicationDto application;
        /** Danh sách công việc của giao dịch này (mỗi giao dịch có tối đa 1 công việc hiện hành). */
        private List<TaskDto> tasks;
        /** Danh sách bằng chứng của giao dịch này (mỗi giao dịch có tối đa 1 bằng chứng hiện hành). */
        private List<EvidenceDto> evidence;

        // ─── Đánh giá giao dịch (người thuê dịch vụ đánh giá nhà cung cấp sau khi hoàn thành) ───
        /** Người dùng hiện tại có được đánh giá giao dịch này không (là bên thuê + đã hoàn thành + chưa đánh giá). */
        private boolean canReview;
        /** Người dùng hiện tại đã đánh giá giao dịch này chưa. */
        private boolean reviewedByMe;
        /** Số sao người dùng hiện tại đã cho (null nếu chưa đánh giá). */
        private Integer myRating;
        /** Nhà cung cấp (bên nhận tiền) — người được đánh giá. */
        private String reviewTargetUsername;
        private String reviewTargetFullname;
    }
}
