package com.exe.itsharing.entity.trade;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Entity
@Data
@NoArgsConstructor
@SuperBuilder
public class TradePost implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "username")
    private User user;
    
    @Enumerated(EnumType.STRING)
    private TradePostType postType;
        
    @Enumerated(EnumType.STRING)
    private TradeType type;

    @ManyToMany
    private List<Skill> skill;
    
    private String title;

    private String content;

    private String url;

    private String resultUrl;

    private Integer minutes;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Project project;
    
    private LocalDateTime deadline;

    private Integer applicationLimit;

    private Integer applicationCount;

    private Long price;

    @OneToMany(cascade = {jakarta.persistence.CascadeType.MERGE, jakarta.persistence.CascadeType.REMOVE, jakarta.persistence.CascadeType.REFRESH, jakarta.persistence.CascadeType.DETACH}, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<TradeResource> tradeResource;

    @ManyToOne
    @JoinColumn(name = "conversation_id")
    private Conversation conversation;

    private Boolean approved;

    private LocalDateTime createdAt;
}
