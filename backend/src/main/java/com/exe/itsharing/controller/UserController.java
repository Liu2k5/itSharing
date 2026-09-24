package com.exe.itsharing.controller;

import java.io.IOException;
import java.security.Principal;
import java.util.List;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.review.MemberRatingDto;
import com.exe.itsharing.dto.skill.UserSkillDto;
import com.exe.itsharing.dto.user.MemberProfileDto;
import com.exe.itsharing.dto.user.PasswordChangeDto;
import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.dto.user.UserSuggestionDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.review.MemberReviewService;
import com.exe.itsharing.service.skill.UserSkillService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.USER)
public class UserController {
    private final UserService userService;
    private final UserSkillService userSkillService;
    private final MemberReviewService memberReviewService;
    private final ResourceService resourceService;
    private final FileStorageService fileStorageService;

    // ─── Profile ───────────────────────────────────────────────
    @GetMapping("/profile")
    public UserDto getProfile(Principal principal) {
        return userService.toDto(userService.getProfile(principal));
    }

    /**
     * GET /api/user/search?q=mem&limit=8 — Gợi ý người dùng theo TÊN ĐĂNG NHẬP hoặc HỌ TÊN.
     * Dùng cho ô nhập "thêm thành viên dự án" và "thêm thành viên cuộc hội thoại".
     * Chỉ trả về thông tin công khai (username, họ tên, có avatar hay không).
     */
    @GetMapping("/search")
    public List<UserSuggestionDto> searchUsers(@RequestParam("q") String q,
            @RequestParam(required = false) Integer limit,
            Principal principal) {
        return userService.searchSuggestions(q, limit, principal);
    }

    @PutMapping("/profile")
    public UserDto updateProfile(@RequestBody UserDto userDto, Principal principal) {
        return userService.toDto(userService.updateProfile(principal, userDto));
    }

    /**
     * PUT /api/user/bank — Cập nhật tài khoản ngân hàng (bin + số tài khoản).
     * Xác minh qua VietQR lookup và lưu tên chủ tài khoản trả về.
     */
    @PutMapping("/bank")
    public UserDto updateBank(@RequestBody UserDto userDto, Principal principal) {
        return userService.toDto(userService.updateBankInfo(
                principal, userDto.getBankBin(), userDto.getBankAccountNumber()));
    }

    /** DELETE /api/user/bank — Xóa thông tin ngân hàng (gỡ liên kết). */
    @DeleteMapping("/bank")
    public UserDto clearBank(Principal principal) {
        return userService.toDto(userService.clearBankInfo(principal));
    }

    // ─── Password ─────────────────────────────────────────────
    @PutMapping("/password")
    public void changePassword(@RequestBody PasswordChangeDto dto, Principal principal) {
        userService.changePassword(principal, dto.getOldPassword(), dto.getNewPassword());
    }

    // ─── Skills ────────────────────────────────────────────────
    @GetMapping("/skill")
    public List<UserSkillDto> getSkills(Principal principal) {
        return userSkillService.findByUsername(principal).stream()
                .map(userSkillService::toDto)
                .toList();
    }

    @PostMapping("/skill")
    public UserSkillDto add(@RequestBody UserSkillDto dto, Principal principal) {
        return userSkillService.toDto(userSkillService.add(principal, dto));
    }

    @PutMapping("/skill")
    public UserSkillDto update(@RequestBody UserSkillDto dto, Principal principal) {
        return userSkillService.toDto(userSkillService.update(principal, dto));
    }

    @DeleteMapping("/skill/{skillId}")
    public void delete(@PathVariable Long skillId, Principal principal) {
        userSkillService.delete(principal, skillId);
    }

    // ─── Member public profile ─────────────────────────────────
    @GetMapping("/member/{username}")
    public MemberProfileDto getMemberProfile(@PathVariable String username) {
        var user = userService.findById(username);
        if (user == null) return null;

        List<UserSkillDto> skills = userSkillService.findByUsername(username).stream()
                .map(userSkillService::toDto)
                .toList();

        // Điểm đánh giá + số việc hoàn thành được tính trực tiếp từ dữ liệu gốc
        // (bảng member_review + trade) — không lưu bản sao để tránh lệch số liệu.
        MemberRatingDto rating = memberReviewService.ratingOf(username);

        return MemberProfileDto.builder()
                .username(user.getUsername())
                .fullname(user.getFullname())
                .avatar(resourceService.toDto(user.getAvatar()))
                .banner(resourceService.toDto(user.getBanner()))
                .roles(user.getRole() != null ? user.getRole().stream().map(Enum::name).toList() : List.of())
                .skills(skills)
                .totalRating(rating.getTotalRating())
                .reviewCount(rating.getReviewCount())
                .completedTasks(rating.getCompletedTasks())
                .build();
    }

    // ─── Avatar / Banner (public image serving) ───────────────
    @GetMapping("/avatar/{username}")
    public ResponseEntity<InputStreamResource> getAvatar(@PathVariable String username) throws IOException {
        User user = userService.findById(username);
        if (user == null || user.getAvatar() == null) {
            return ResponseEntity.notFound().build();
        }
        return serveResource(user.getAvatar());
    }

    @GetMapping("/banner/{username}")
    public ResponseEntity<InputStreamResource> getBanner(@PathVariable String username) throws IOException {
        User user = userService.findById(username);
        if (user == null || user.getBanner() == null) {
            return ResponseEntity.notFound().build();
        }
        return serveResource(user.getBanner());
    }

    private ResponseEntity<InputStreamResource> serveResource(Resource res) throws IOException {
        String bucket = res.getBucket().getName().toLowerCase();
        String key = res.getKey();
        ResponseInputStream<GetObjectResponse> s3Stream = fileStorageService.download(bucket, key);
        InputStreamResource body = new InputStreamResource(s3Stream);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(res.getMimeType() != null ? res.getMimeType() : "application/octet-stream"))
                .contentLength(s3Stream.response().contentLength())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + res.getName() + "\"")
                .body(body);
    }
}
