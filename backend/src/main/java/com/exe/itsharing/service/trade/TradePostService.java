package com.exe.itsharing.service.trade;

import java.security.Principal;
import java.util.Collection;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradePostDto;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.trade.TradePostType;
import com.exe.itsharing.entity.trade.TradeType;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradePostTypeEnum;
import com.exe.itsharing.enums.TradeTypeEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.service.project.ProjectService;
import com.exe.itsharing.service.skill.SkillService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TradePostService implements DtoMapping<TradePost, TradePostDto> {
    private final TradePostRepository tradePostRepository;
    private final TradePostTypeService tradePostTypeService;
    private final TradeTypeService tradeTypeService;
    private final UserService userService;
    private final SkillService skillService;
    private final ProjectService projectService;
    private final Utils utils;

    @Override
    public TradePostDto toDto(TradePost entity) {
        if (entity == null) {
            return null;
        }
        return TradePostDto.builder()
                .id(entity.getId())
                .postTypeId(utils.safe(() -> entity.getPostType().getId()))
                .username(entity.getUser().getUsername())
                .typeId(utils.safe(() -> entity.getType().getId()))
                .skillId(entity.getSkill().stream().map(skill -> utils.safe(() -> skill.getId())).toList())
                .title(entity.getTitle())
                .content(entity.getContent())
                .projectId(utils.safe(() -> entity.getProject().getId()))
                .deadline(entity.getDeadline())
                .applicationLimit(entity.getApplicationLimit())
                .price(entity.getPrice())
                .approved(entity.isApproved())
                .createdAt(entity.getCreatedAt())
                .userFullName(utils.safe(() -> entity.getUser().getFullname()))
                .postType(utils.safe(() -> entity.getPostType().getName()))
                .tradeType(utils.safe(() -> entity.getType().getName()))
                .skillName(entity.getSkill().stream().map(skill -> utils.safe(() -> skill.getName())).toList())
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
        Project project = projectService.findById(dto.getProjectId());

        return TradePost.builder()
                .id(dto.getId())
                .postType(postType)
                .user(user)
                .type(type)
                .skill(skills)
                .title(dto.getTitle())
                .content(dto.getContent())
                .project(project)
                .deadline(dto.getDeadline())
                .applicationLimit(dto.getApplicationLimit())
                .price(dto.getPrice())
                .approved(dto.isApproved())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public void init() {
        if (tradePostRepository.count() == 0) {
            Skill skill1 = skillService.findByName("Java");
            Project project1 = projectService.findByName("Dự án quản lý bán hàng");
            TradePost post1 = TradePost.builder()
                    .postType(tradePostTypeService.get(TradePostTypeEnum.REQUEST))
                    .user(userService.findById("member"))
                    .type(tradeTypeService.get(TradeTypeEnum.SURVEY))
                    .skill(List.of(skill1))
                    .title("Khảo sát thị trường cho việc thuê dịch vụ viết phần mềm Java")
                    .content("Tôi cần khảo sát thị trường để thuê dịch vụ viết phần mềm Java. Ai có kinh nghiệm trong lĩnh vực này và có thể cung cấp dịch vụ chất lượng, vui lòng liên hệ với tôi.")
                    .price(50L)
                    .approved(true)
                    .project(project1)
                    .deadline(null)
                    .applicationLimit(null)
                    .build();

            Skill skill2 = skillService.findByName("Python");
            Project project2 = projectService.findByName("Dự án phân tích dữ liệu");
            TradePost post2 = TradePost.builder()
                    .postType(tradePostTypeService.get(TradePostTypeEnum.OFFER))
                    .user(userService.findById("member"))
                    .type(tradeTypeService.get(TradeTypeEnum.SURVEY))
                    .skill(List.of(skill2))
                    .title("Cung cấp dịch vụ viết phần mềm Python")
                    .content("Tôi có kinh nghiệm trong việc viết phần mềm Python và sẵn sàng cung cấp dịch vụ này. Nếu bạn đang cần thuê dịch vụ viết phần mềm Python, hãy liên hệ với tôi để thảo luận chi tiết về yêu cầu và giá cả.")
                    .price(100L)
                    .approved(true)
                    .project(project2)
                    .deadline(null)
                    .applicationLimit(null)
                    .build();

            tradePostRepository.saveAll(List.of(post1, post2));
        }
    }

    public List<TradePostDto> findAll() {
        return tradePostRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    public TradePostDto create(TradePostDto tradePostDto, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }
        // User user = userService.findById(principal.getName());
        TradePost tradePost = toEntity(tradePostDto);
        tradePostRepository.save(tradePost);
        return tradePostDto;
    }

    public TradePostDto update(Long id, TradePostDto tradePostDto, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }
        TradePost tradePost = toEntity(tradePostDto);
        tradePostRepository.save(tradePost);
        return tradePostDto;
    }

    public void delete(Long id, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }
        tradePostRepository.deleteById(id);
    }

    public List<TradePost> findByType_Name(String typeName) {
        return tradePostRepository.findByType_Name(typeName);
    }

    public List<TradePost> findByPostType_NameAndType_Name(String postTypeName, String typeName) {
        return tradePostRepository.findByPostType_NameAndType_Name(postTypeName, typeName);
    }

}
