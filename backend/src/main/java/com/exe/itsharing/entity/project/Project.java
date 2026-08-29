package com.exe.itsharing.entity.project;

import java.io.Serializable;
import java.time.LocalDate;

import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.enums.entity.ProjectStatus;
import com.exe.itsharing.enums.entity.ProjectType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Project implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private ProjectType type;

    @Column(length = 100)
    private String name;

    @Column(length = 1000)
    private String description;

    private String website;

    private LocalDate createdAt;

    @Enumerated(EnumType.STRING)
    private ProjectStatus status;

    @ManyToOne
    @JoinColumn(name = "conversation_id")
    private Conversation conversation;
}
