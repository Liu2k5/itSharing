package com.exe.itsharing.entity.trade;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.entity.AttachmentPaymentType;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class TradeResource {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String mimeType;

    private String url;

    private String name;

    private Long size;

    private LocalDateTime createdAt;

    @Enumerated(EnumType.STRING)
    private AttachmentPaymentType type;

}
