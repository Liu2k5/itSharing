package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.trade.TradeDto;
import com.exe.itsharing.service.trade.TradeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.TRADE)
public class TradeController {
    private final TradeService tradeService;

    /**
     * GET /api/trade/by-post/{tradePostId}
     * Lấy các giao dịch (kèm tradeId) của user hiện tại liên quan đến một bài đăng.
     * Dùng để lấy tradeId truyền cho TradePostActions.
     */
    @GetMapping("/by-post/{tradePostId}")
    public List<TradeDto> getTradesByPost(@PathVariable Long tradePostId, Principal principal) {
        return tradeService.findTradesByTradePostId(tradePostId, principal);
    }
}
