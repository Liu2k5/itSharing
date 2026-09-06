package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.sanction.SanctionDto;
import com.exe.itsharing.enums.entity.SanctionStatus;
import com.exe.itsharing.service.sanction.SanctionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.SANCTION)
public class SanctionController {
    private final SanctionService sanctionService;

    /** GET /api/sanction?username=&status= — danh sách xử phạt (Moderator/Admin). */
    @GetMapping
    public List<SanctionDto> list(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) SanctionStatus status,
            Principal principal) {
        return sanctionService.list(username, status, principal);
    }

    /** POST /api/sanction — áp dụng hình thức xử phạt cho người dùng. */
    @PostMapping
    public SanctionDto apply(@RequestBody SanctionDto dto, Principal principal) {
        return sanctionService.apply(dto, principal);
    }

    /** PUT /api/sanction/{id}/revoke — gỡ bỏ hình thức xử phạt. */
    @PutMapping("/{id}/revoke")
    public SanctionDto revoke(@PathVariable Long id, Principal principal) {
        return sanctionService.revoke(id, principal);
    }
}
