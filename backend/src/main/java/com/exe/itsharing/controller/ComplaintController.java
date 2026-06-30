package com.exe.itsharing.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.complaint.ComplaintDto;
import com.exe.itsharing.service.complaint.ComplaintService;

import lombok.RequiredArgsConstructor;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.COMPLAINT)
public class ComplaintController {
    private final ComplaintService complaintService;

    @GetMapping
    public List<ComplaintDto> getComplaints() {
        return complaintService.findAll().stream()
                .map(complaintService::toDto)
                .toList();
    }

    @PostMapping
    public void createComplaint(@RequestBody ComplaintDto complaintDto, Principal principal) {
        complaintService.create(complaintDto, principal);
    }

    @PutMapping("/{complaintId}")
    public void updateComplaint(@PathVariable Long complaintId, @RequestBody ComplaintDto complaintDto, Principal principal) {
        complaintService.update(complaintId, complaintDto, principal);
    }

    @DeleteMapping("/{complaintId}")
    public void deleteComplaint(@PathVariable Long complaintId, Principal principal) {
        complaintService.delete(complaintId, principal);
    }



    @GetMapping("/{complaintId}")
    public ComplaintDto getComplaintById(@PathVariable Long complaintId) {
        return complaintService.toDto(complaintService.findById(complaintId));
    }
}
