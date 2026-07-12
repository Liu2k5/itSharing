package com.exe.itsharing.controller;

import com.exe.itsharing.service.task.TaskService;
import java.security.Principal;
import java.util.List;

import java.util.Map;
import java.util.stream.Collectors;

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
import com.exe.itsharing.dto.trade.TradePostDto;
import com.exe.itsharing.dto.trade.TradePostDetailDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.service.message.ConversationService;
import com.exe.itsharing.service.task.ApplicationService;
import com.exe.itsharing.entity.trade.TradeResource;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.service.user.UserService;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.TRADE_POST)
public class TradePostController {
    private final TaskService taskService;
    private final TradePostService tradePostService;
    private final ApplicationService applicationService;
    private final TradeService tradeService;
    private final ConversationService conversationService;
    private final UserService userService;
    private final FileStorageService fileStorageService;

    @GetMapping("/{postTypeCode}/{typeCode}")
    public List<TradePostDto> getTradePosts(@PathVariable String typeCode, @PathVariable String postTypeCode) {
        return tradePostService.findByPostType_CodeAndType_Code(postTypeCode, typeCode).stream()
                                .map(tradePostService::toDto)
                                .toList();
    }

    @PostMapping
    public TradePostDto createTradePost(@RequestBody TradePostDto tradePostDto, Principal principal) {
        return tradePostService.create(tradePostDto, principal);
    }

    @PutMapping("/{id}")
    public TradePostDto updateTradePost(@PathVariable Long id, @RequestBody TradePostDto tradePostDto, Principal principal) {
        return tradePostService.update(id, tradePostDto, principal);
    }

    @DeleteMapping("/{id}")
    public void deleteTradePost(@PathVariable Long id, Principal principal) {
        tradePostService.delete(id, principal);
    }

    @GetMapping("/{id}/available-actions")
    public List<TradeBusinessAction> getAvailableActions(@PathVariable Long id, Principal principal) {
        return tradeService.getAvailableActions(id, principal);
    }

    @GetMapping("/available-actions/batch")
    public Map<Long, List<TradeBusinessAction>> getAvailableActionsBatch(@RequestParam List<Long> ids, Principal principal) {
        return ids.stream()
                .collect(Collectors.toMap(
                    id -> id,
                    id -> tradeService.getAvailableActions(id, principal)
                ));
    }

    /** POST /api/trade-post/{id}/connect-conversation — Tạo + liên kết cuộc trò chuyện */
    @PostMapping("/{id}/connect-conversation")
    public Map<String, Object> connectConversation(@PathVariable Long id, @RequestBody Map<String, String> body, Principal principal) {
        String conversationName = body.get("conversationName");
        TradePostDto post = tradePostService.toDto(tradePostService.findById(id));
        User currentUser = userService.findById(principal.getName());
        User postOwner = userService.findById(post.getUsername());

        var conversation = conversationService.create(conversationName, List.of(postOwner), currentUser);
        tradePostService.connectConversation(id, conversation.getId());

        return Map.of("conversationId", conversation.getId());
    }

    /** DELETE /api/trade-post/{id}/disconnect-conversation — Gỡ liên kết cuộc trò chuyện */
    @DeleteMapping("/{id}/disconnect-conversation")
    public void disconnectConversation(@PathVariable Long id) {
        tradePostService.disconnectConversation(id);
    }

    /** GET /api/trade-post/{id}/detail — Chi tiết bài đăng kèm participants, applications, tasks, evidence */
    @GetMapping("/{id}/detail")
    public TradePostDetailDto getDetail(@PathVariable Long id, Principal principal) {
        return tradePostService.getDetail(id, principal.getName());
    }

    @PostMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id, Principal principal) throws Exception {
        TradeResource resource = tradePostService.downloadAttachment(id, principal);
        if (resource == null) {
            return ResponseEntity.notFound().build();
        }
        String bucket = resource.getUrl();
        String key = String.valueOf(resource.getId());
        ResponseInputStream<GetObjectResponse> s3Stream = fileStorageService.download(bucket, key);
        byte[] data = s3Stream.readAllBytes();
        ByteArrayResource body = new ByteArrayResource(data);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(resource.getMimeType()))
                .contentLength(data.length)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getName() + "\"")
                .body(body);
    }
    

}
