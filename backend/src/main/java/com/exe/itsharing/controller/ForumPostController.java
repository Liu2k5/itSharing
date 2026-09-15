package com.exe.itsharing.controller;

import java.io.IOException;
import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.forum.CommentDto;
import com.exe.itsharing.dto.forum.ForumPostDto;
import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.enums.StorageBucket;
import com.exe.itsharing.service.forum.ForumPostService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.FORUM)
public class ForumPostController {
    private final ForumPostService forumPostService;

    @GetMapping
    public List<ForumPostDto> getAll(@RequestParam(required = false) String q, Principal principal) {
        return forumPostService.findAll(q, principal);
    }

    /** GET /api/forum/moderation/pending — bài viết chờ duyệt (Moderator/Admin). */
    @GetMapping("/moderation/pending")
    public List<ForumPostDto> getPendingPosts(Principal principal) {
        return forumPostService.findPending(principal);
    }

    /** POST /api/forum/{id}/approve — duyệt bài viết (Moderator/Admin). */
    @PostMapping("/{id}/approve")
    public ForumPostDto approvePost(@PathVariable Long id, Principal principal) {
        return forumPostService.moderate(id, true, principal);
    }

    /** POST /api/forum/{id}/reject — từ chối bài viết (Moderator/Admin). */
    @PostMapping("/{id}/reject")
    public ForumPostDto rejectPost(@PathVariable Long id, Principal principal) {
        return forumPostService.moderate(id, false, principal);
    }

    @GetMapping("/{id}")
    public ForumPostDto get(@PathVariable Long id) {
        return forumPostService.findById(id);
    }

    @PostMapping
    public ForumPostDto create(@RequestBody ForumPostDto dto, Principal principal) {
        return forumPostService.create(dto, principal);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, Principal principal) {
        forumPostService.delete(id, principal);
    }

    @PostMapping("/{id}/comment")
    public CommentDto addComment(@PathVariable Long id, @RequestBody Map<String, String> body, Principal principal) {
        return forumPostService.addComment(id, body, principal);
    }

    @GetMapping("/{id}/comments")
    public List<CommentDto> getComments(@PathVariable Long id) {
        return forumPostService.getComments(id);
    }

    @DeleteMapping("/{commentId}/comment")
    public void deleteComment(@PathVariable Long commentId, Principal principal) {
        forumPostService.deleteComment(commentId, principal);
    }

    @PostMapping("/{id}/comment/{commentId}/resource")
    public ResourceDto uploadCommentResource(
            @PathVariable Long id,
            @PathVariable Long commentId,
            @RequestParam("file") MultipartFile file) throws IOException {
        return forumPostService.uploadCommentResource(
                commentId,
                file.getOriginalFilename(),
                file.getContentType(),
                file.getSize(),
                file.getInputStream(),
                StorageBucket.FORUM);
    }

    @GetMapping("/{id}/comment/{commentId}/resources")
    public List<ResourceDto> getCommentResources(@PathVariable Long id, @PathVariable Long commentId) {
        return forumPostService.getCommentResources(commentId);
    }

    @PostMapping("/{id}/resource")
    public ResourceDto uploadResource(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        return forumPostService.uploadResource(
                id,
                file.getOriginalFilename(),
                file.getContentType(),
                file.getSize(),
                file.getInputStream(),
                StorageBucket.FORUM);
    }

    @GetMapping("/{id}/resources")
    public List<ResourceDto> getResources(@PathVariable Long id) {
        return forumPostService.getResources(id);
    }
}
