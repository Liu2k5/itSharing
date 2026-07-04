package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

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
import com.exe.itsharing.entity.review.ReputationScore;
import com.exe.itsharing.repository.review.ReputationScoreRepository;
import com.exe.itsharing.service.skill.UserSkillService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.USER)
public class UserController {
    private final UserService userService;
    private final UserSkillService userSkillService;
    private final ReputationScoreRepository reputationScoreRepository;

    // ─── Profile ───────────────────────────────────────────────
    @GetMapping("/profile")
    public UserDto getProfile(Principal principal) {
        if (principal == null) return null;
        return userService.toDto(userService.findById(principal.getName()));
    }

    @PutMapping("/profile")
    public UserDto updateProfile(@RequestBody UserDto userDto, Principal principal) {
        if (principal == null) return null;
        return userService.toDto(userService.updateProfile(principal.getName(), userDto));
    }

    // ─── Password ──────────────────────────────────────────────
    @PutMapping("/password")
    public void changePassword(@RequestBody PasswordChangeDto dto, Principal principal) {
        if (principal == null) return;
        userService.changePassword(principal.getName(), dto.getOldPassword(), dto.getNewPassword());
    }

    // ─── Skills ────────────────────────────────────────────────
    @GetMapping("/skill")
    public List<UserSkillDto> getSkills(Principal principal) {
        if (principal == null) return List.of();
        return userSkillService.findByUsername(principal.getName()).stream()
                .map(userSkillService::toDto)
                .toList();
    }

    @PostMapping("/skill")
    public UserSkillDto addSkill(@RequestBody UserSkillDto dto, Principal principal) {
        if (principal == null) return null;
        dto.setUsername(principal.getName());
        return userSkillService.toDto(userSkillService.save(dto));
    }

    @PutMapping("/skill")
    public UserSkillDto updateSkill(@RequestBody UserSkillDto dto, Principal principal) {
        if (principal == null) return null;
        dto.setUsername(principal.getName());
        return userSkillService.toDto(userSkillService.update(dto));
    }

    @DeleteMapping("/skill/{skillId}")
    public void removeSkill(@PathVariable Long skillId, Principal principal) {
        if (principal == null) return;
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
                .avatarUrl(user.getAvatarUrl())
                .bannerUrl(user.getBannerUrl())
                .skills(skills)
                .totalRating(reputation != null ? reputation.getTotalRating() : null)
                .completedTasks(reputation != null ? reputation.getCompletedTasks() : null)
                .build();
    }
}
