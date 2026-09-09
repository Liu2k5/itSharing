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
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.skill.UserSkillDto;
import com.exe.itsharing.dto.user.MemberProfileDto;
import com.exe.itsharing.dto.user.PasswordChangeDto;
import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.review.ReputationScore;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.repository.review.ReputationScoreRepository;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.skill.UserSkillService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.USER)
public class UserController {
    private final UserService userService;
    private final UserSkillService userSkillService;
    private final ReputationScoreRepository reputationScoreRepository;
    private final ResourceService resourceService;
    private final FileStorageService fileStorageService;
    private final ValidationUtils validationUtils;

    // ─── Profile ───────────────────────────────────────────────
    @GetMapping("/profile")
    public UserDto getProfile(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return userService.toDto(userService.findById(principal.getName()));
    }

    @PutMapping("/profile")
    public UserDto updateProfile(@RequestBody UserDto userDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return userService.toDto(userService.updateProfile(principal.getName(), userDto));
    }

    /**
     * PUT /api/user/bank — Cập nhật tài khoản ngân hàng (bin + số tài khoản).
     * Xác minh qua VietQR lookup và lưu tên chủ tài khoản trả về.
     */
    @PutMapping("/bank")
    public UserDto updateBank(@RequestBody UserDto userDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return userService.toDto(userService.updateBankInfo(
                principal.getName(), userDto.getBankBin(), userDto.getBankAccountNumber()));
    }

    /** DELETE /api/user/bank — Xóa thông tin ngân hàng (gỡ liên kết). */
    @DeleteMapping("/bank")
    public UserDto clearBank(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return userService.toDto(userService.clearBankInfo(principal.getName()));
    }

    // ─── Password ──────────────────────────────────────────────
    @PutMapping("/password")
    public void changePassword(@RequestBody PasswordChangeDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        userService.changePassword(principal.getName(), dto.getOldPassword(), dto.getNewPassword());
    }

    // ─── Skills ────────────────────────────────────────────────
    @GetMapping("/skill")
    public List<UserSkillDto> getSkills(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return userSkillService.findByUsername(principal.getName()).stream()
                .map(userSkillService::toDto)
                .toList();
    }

    @PostMapping("/skill")
    public UserSkillDto add(@RequestBody UserSkillDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        dto.setUsername(principal.getName());
        return userSkillService.toDto(userSkillService.add(dto));
    }

    @PutMapping("/skill")
    public UserSkillDto update(@RequestBody UserSkillDto dto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        dto.setUsername(principal.getName());
        return userSkillService.toDto(userSkillService.update(dto));
    }

    @DeleteMapping("/skill/{skillId}")
    public void delete(@PathVariable Long skillId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        userSkillService.delete(principal.getName(), skillId);
    }

    // ─── Member public profile ─────────────────────────────────
    @GetMapping("/member/{username}")
    public MemberProfileDto getMemberProfile(@PathVariable String username) {
        var user = userService.findById(username);
        if (user == null) return null;

        List<UserSkillDto> skills = userSkillService.findByUsername(username).stream()
                .map(userSkillService::toDto)
                .toList();

        ReputationScore reputation = reputationScoreRepository.findById(username).orElse(null);

        return MemberProfileDto.builder()
                .username(user.getUsername())
                .fullname(user.getFullname())
                .avatar(resourceService.toDto(user.getAvatar()))
                .banner(resourceService.toDto(user.getBanner()))
                .skills(skills)
                .totalRating(reputation != null ? reputation.getTotalRating() : null)
                .completedTasks(reputation != null ? reputation.getCompletedTasks() : null)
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
