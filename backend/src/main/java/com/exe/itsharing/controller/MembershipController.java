package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.membership.MembershipSummaryDto;
import com.exe.itsharing.dto.membership.PackageDto;
import com.exe.itsharing.service.user.MembershipService;

import lombok.RequiredArgsConstructor;

/**
 * API cho GÓI NGƯỜI DÙNG: xem gói + hạn mức + mức sử dụng của bản thân, xem bảng giá 3 gói,
 * và (Admin/Moderator) gán gói cho người dùng.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.MEMBERSHIP)
public class MembershipController {
    private final MembershipService membershipService;

    /** GET /api/membership/me — gói hiện tại + hạn mức + mức sử dụng. */
    @GetMapping("/me")
    public MembershipSummaryDto getMyMembership(Principal principal) {
        return membershipService.summary(principal);
    }

    /** GET /api/membership/packages — danh sách 3 gói (Free/Bạc/Vàng) để hiển thị bảng so sánh. */
    @GetMapping("/packages")
    public List<PackageDto> getPackages() {
        return membershipService.listPackages();
    }

    /**
     * PUT /api/membership/users/{username}/package/{code}?durationDays=180
     * Gán gói (FREE/SILVER/GOLD) cho một người dùng — chỉ Admin/Moderator.
     */
    @PutMapping("/users/{username}/package/{code}")
    public MembershipSummaryDto setUserPackage(@PathVariable String username,
            @PathVariable String code,
            @RequestParam(required = false) Integer durationDays,
            Principal principal) {
        membershipService.setPackage(username, code, durationDays, principal);
        return membershipService.summaryForUser(username);
    }
}
