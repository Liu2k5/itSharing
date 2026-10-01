package com.exe.itsharing.controller;

import com.exe.itsharing.service.task.TaskService;
import java.security.Principal;
import java.util.List;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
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
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.service.task.ApplicationService;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradeService;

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
    private final FileStorageService fileStorageService;

    @GetMapping("/{postTypeCode}/{typeCode}")
    public Page<TradePostDto> getTradePosts(
            @PathVariable String typeCode,
            @PathVariable String postTypeCode,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String q,
            Principal principal) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        return tradePostService.findByPostType_CodeAndType_Code(
                postTypeCode,
                typeCode,
                q,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt")),
                principal);
    }

    /** GET /api/trade-post/moderation/pending — danh sách bài đăng chờ duyệt (Moderator). */
    @GetMapping("/moderation/pending")
    public List<TradePostDto> getPendingPosts() {
        return tradePostService.findPending();
    }

    /** POST /api/trade-post/approve/{id} — Moderator duyệt bài đăng. */
    @PostMapping("/approve/{id}")
    public TradePostDto approvePost(@PathVariable Long id, Principal principal) {
        return tradePostService.approve(id, principal);
    }

    /** POST /api/trade-post/approve/{id}/reject — Moderator từ chối bài đăng. */
    @PostMapping("/approve/{id}/reject")
    public TradePostDto rejectPost(@PathVariable Long id, Principal principal) {
        return tradePostService.reject(id, principal);
    }

    @PostMapping
    public TradePostDto createTradePost(@RequestBody TradePostDto tradePostDto, Principal principal) {
        return tradePostService.create(tradePostDto, principal);
    }

    @PutMapping("/{id}")
    public TradePostDto updateTradePost(@PathVariable Long id, @RequestBody TradePostDto tradePostDto, Principal principal) {
        return tradePostService.update(id, tradePostDto, principal);
    }

    /** POST /api/trade-post/{id}/close — Chủ bài đăng (hoặc admin/moderator) đóng bài đăng. */
    @PostMapping("/{id}/close")
    public TradePostDto closeTradePost(@PathVariable Long id, Principal principal) {
        return tradePostService.closeTradePost(id, principal);
    }

    /** GET /api/trade-post/my/{typeCode} — Các bài đã đăng của chính user theo loại (tab "Bài của tôi"). */
    @GetMapping("/my/{typeCode}")
    public List<TradePostDto> getMyPosts(@PathVariable String typeCode, Principal principal) {
        return tradePostService.findMineByType(typeCode, principal);
    }

    @DeleteMapping("/{id}")
    public void deleteTradePost(@PathVariable Long id, Principal principal) {
        tradePostService.delete(id, principal);
    }

    @GetMapping("/{id}/available-actions")
    public List<TradeBusinessAction> getPermittedActions(@PathVariable Long id,
            @RequestParam(required = false) Long tradeId, Principal principal) {
        return tradeService.getPermittedActions(id, tradeId, principal);
    }

    /** POST /api/trade-post/{id}/connect-conversation — Tạo + liên kết cuộc trò chuyện */
    @PostMapping("/{id}/connect-conversation")
    public Map<String, Object> connectConversation(@PathVariable Long id, @RequestBody Map<String, String> body, Principal principal) {
        var conversation = tradePostService.createAndConnectConversation(id, body.get("conversationName"), principal);
        return Map.of("conversationId", conversation.getId());
    }

    /** DELETE /api/trade-post/{id}/disconnect-conversation — Gỡ liên kết cuộc trò chuyện */
    @DeleteMapping("/{id}/disconnect-conversation")
    public void disconnectConversation(@PathVariable Long id, Principal principal) {
        tradePostService.disconnectConversation(id, principal);
    }

    /** GET /api/trade-post/{id}/detail — Chi tiết bài đăng kèm participants, applications, tasks, evidence */
    @GetMapping("/{id}/detail")
    public TradePostDetailDto getDetail(@PathVariable Long id, Principal principal) {
        return tradePostService.getDetail(id, principal);
    }

    @PostMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id, Principal principal) throws Exception {
        com.exe.itsharing.entity.resource.Resource resource = tradePostService.downloadAttachment(id, principal);
        if (resource == null) {
            return ResponseEntity.notFound().build();
        }
        String bucket = resource.getBucket().getName();
        String key = resource.getKey();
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

    /**
     * GET /api/trade-post/{id}/image — ẢNH MINH HỌA của bài đăng.
     *
     * Công khai (GET /api/trade-post/** đã permitAll) vì ảnh được nhúng qua thẻ
     * {@code <img src>} — trình duyệt không gửi được header Authorization — và KHÔNG
     * tính vào hạn mức "download/tháng" của gói (khác endpoint /download).
     */
    @GetMapping("/{id}/image")
    public ResponseEntity<Resource> image(@PathVariable Long id) throws Exception {
        com.exe.itsharing.entity.resource.Resource image = tradePostService.findImage(id);
        if (image == null) {
            return ResponseEntity.notFound().build();
        }
        ResponseInputStream<GetObjectResponse> s3Stream =
                fileStorageService.download(image.getBucket().getName(), image.getKey());
        byte[] data = s3Stream.readAllBytes();
        ByteArrayResource body = new ByteArrayResource(data);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.getMimeType() != null
                        ? image.getMimeType() : "application/octet-stream"))
                .contentLength(data.length)
                // inline để trình duyệt hiển thị ảnh thay vì tải về
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(body);
    }

}
