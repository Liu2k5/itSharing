package com.exe.itsharing.controller;

import com.exe.itsharing.service.task.TaskService;
import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.task.ApplicationDto;
import com.exe.itsharing.dto.trade.TradePostDto;
import com.exe.itsharing.service.task.ApplicationService;
import com.exe.itsharing.service.task.TaskResourceService;
import com.exe.itsharing.service.trade.TradePostService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.TRADE_POST)
public class TradePostController {
    private final TaskService taskService;
    private final TradePostService tradePostService;
    private final ApplicationService applicationService;
    private final TaskResourceService taskResourceService;

    @GetMapping("/{postTypeCode}/{typeCode}")
    public List<TradePostDto> getTradePosts(@PathVariable String typeCode, @PathVariable String postTypeCode) {
        return tradePostService.findByPostType_CodeAndType_Code(postTypeCode, typeCode);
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


    @PostMapping("/apply/{tradePostId}")
    public void applyToTradePost(@PathVariable Long tradePostId, @RequestBody ApplicationDto applicationDto, Principal principal) {
        applicationService.apply(tradePostId, applicationDto, principal);
    }

}
