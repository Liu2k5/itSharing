package com.exe.itsharing.config;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.dto.trade.TradePostDto;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
public class TradePostController implements DtoMapping<TradePost, TradePostDto> {
    private final TradePostService tradePostService;
    private final Utils utils;

    @Override
    public TradePostDto toDto(TradePost entity) {
        if (entity == null) {
            return null;
        }

        List<Long> skillIds = entity.getSkill() != null ? entity.getSkill().stream().map(skill -> skill.getId()).toList() : null;

        return TradePostDto.builder()
                .id(entity.getId())
                .username(utils.safe(() -> entity.getUser().getUsername()))
                .postTypeId((utils.safe(() -> entity.getPostType().getId())))
                .typeId(utils.safe(() -> entity.getType().getId()))
                .skillId(skillIds)
                .title(entity.getTitle())
                .content(entity.getContent())
                .projectId(utils.safe(() -> entity.getProject().getId()))
                .deadline(entity.getDeadline())
                .applicationLimit(entity.getApplicationLimit())
                .price(entity.getPrice())
                .approved(entity.isApproved())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public TradePost toEntity(TradePostDto dto) {
        if (dto == null) {
            return null;
        }

        return TradePost.builder()
                .id(dto.getId())
                .title(dto.getTitle())
                .content(dto.getContent())
                .deadline(dto.getDeadline())
                .applicationLimit(dto.getApplicationLimit())
                .price(dto.getPrice())
                .approved(dto.isApproved())
                .build();
    }

    @GetMapping("/api/trade-posts/{postTypeName}/{typeName}")
    public List<TradePostDto> getTradePosts(@PathVariable String postTypeName, @PathVariable String typeName) {
        return tradePostService.findByPostType_NameAndType_Name(postTypeName, typeName).stream().map(this::toDto).toList();
    }

    @PostMapping("/api/trade-posts")
    public TradePostDto createTradePost(@RequestBody TradePostDto tradePostDto, Principal principal) {
        return tradePostService.create(tradePostDto, principal);
    }

    @PutMapping("/api/trade-posts/{id}")
    public TradePostDto updateTradePost(@PathVariable Long id, @RequestBody TradePostDto tradePostDto, Principal principal) {
        return tradePostService.update(id, tradePostDto, principal);
    }

    @DeleteMapping("/api/trade-posts/{id}")
    public void deleteTradePost(@PathVariable Long id, Principal principal) {
        tradePostService.delete(id, principal);
    }

}
