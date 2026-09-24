package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.review.MemberReviewDto;
import com.exe.itsharing.dto.review.MemberReviewRequest;
import com.exe.itsharing.service.review.MemberReviewService;

import lombok.RequiredArgsConstructor;

/**
 * Đánh giá thành viên (số sao + nhận xét).
 *
 * <ul>
 *   <li>{@code GET  /api/member-review/{username}} — danh sách đánh giá của một thành viên.</li>
 *   <li>{@code POST /api/member-review/trade/{tradeId}} — người thuê dịch vụ đánh giá giao dịch đã hoàn thành.</li>
 *   <li>{@code POST /api/member-review/staff/{username}} — ADMIN/MODERATOR đánh giá một thành viên.</li>
 * </ul>
 *
 * <p>Không có endpoint sửa/xoá: người được đánh giá không thể thay đổi đánh giá về chính mình.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.MEMBER_REVIEW)
public class MemberReviewController {
    private final MemberReviewService memberReviewService;

    @GetMapping("/{username}")
    public List<MemberReviewDto> getByMember(@PathVariable String username) {
        return memberReviewService.findByTarget(username);
    }

    @PostMapping("/trade/{tradeId}")
    public MemberReviewDto reviewTrade(@PathVariable Long tradeId,
            @RequestBody MemberReviewRequest request, Principal principal) {
        return memberReviewService.createForTrade(tradeId, request, principal);
    }

    @PostMapping("/staff/{username}")
    public MemberReviewDto reviewAsStaff(@PathVariable String username,
            @RequestBody MemberReviewRequest request, Principal principal) {
        return memberReviewService.createByStaff(username, request, principal);
    }
}
