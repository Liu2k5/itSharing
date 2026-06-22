package com.exe.itsharing.service.trade;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradePostDto;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.trade.TradePostType;
import com.exe.itsharing.entity.trade.TradeType;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradePostTypeEnum;
import com.exe.itsharing.enums.TradeTypeEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.service.skill.SkillService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TradePostService implements DtoMapping<TradePost, TradePostDto> {
    private final TradePostRepository tradePostRepository;
    private final TradePostTypeService tradePostTypeService;
    private final TradeTypeService tradeTypeService;
    private final UserService userService;
    private final SkillService skillService;

    @Override
    public TradePostDto toDto(TradePost entity) {
        if (entity == null) {
            return null;
        }
        return TradePostDto.builder()
                .id(entity.getId())
                .postTypeId(entity.getPostType().getId())
                .username(entity.getUser().getUsername())
                .typeId(entity.getType().getId())
                .skillId(entity.getSkill().stream().map(Skill::getId).toList())
                .title(entity.getTitle())
                .content(entity.getContent())
                .price(entity.getPrice())
                .approved(entity.isApproved())
                .createdAt(entity.getCreatedAt())
                .userFullName(entity.getUser().getFullname())
                .postType(entity.getPostType().getName())
                .tradeType(entity.getType().getName())
                .skillName(entity.getSkill().stream().map(Skill::getName).toList())
                .build();
    }

    @Override
    public TradePost toEntity(TradePostDto dto) {
        if (dto == null) {
            return null;
        }
        TradePostType postType = tradePostTypeService.findById(dto.getPostTypeId());
        User user = userService.findById(dto.getUsername());
        TradeType type = tradeTypeService.findById(dto.getTypeId());
        List<Skill> skills = dto.getSkillId()
                                .stream()
                                .map(skillId -> skillService.findById(skillId))
                                .toList();

        return TradePost.builder()
                .id(dto.getId())
                .postType(postType)
                .user(user)
                .type(type)
                .skill(skills)
                .title(dto.getTitle())
                .content(dto.getContent())
                .price(dto.getPrice())
                .approved(dto.isApproved())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public void init() {
        if (tradePostRepository.count() == 0) {
            Skill skill1 = skillService.findByName("Java");

            TradePost post1 = TradePost.builder()
                    .postType(tradePostTypeService.get(TradePostTypeEnum.REQUEST))
                    .user(userService.findById("member"))
                    .type(tradeTypeService.get(TradeTypeEnum.SURVEY))
                    .skill(List.of(skill1))
                    .title("Khảo sát thị trường cho việc thuê dịch vụ viết phần mềm Java")
                    .content("Tôi cần khảo sát thị trường để thuê dịch vụ viết phần mềm Java. Ai có kinh nghiệm trong lĩnh vực này và có thể cung cấp dịch vụ chất lượng, vui lòng liên hệ với tôi.")
                    .price(50L)
                    .approved(true)
                    .build();

            tradePostRepository.saveAll(List.of(post1));
        }
    }

}
