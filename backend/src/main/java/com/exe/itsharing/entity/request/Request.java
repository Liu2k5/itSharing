package com.exe.itsharing.entity.request;

import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.entity.user.User;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
@Table(name = "requests")
public class Request {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "username")
    private User user;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Project project;
    
    @ManyToMany
    private List<Skill> skill;

    private String content;

    private Long price;

    private LocalDateTime deadline;

    private Integer applicationLimit;
}
