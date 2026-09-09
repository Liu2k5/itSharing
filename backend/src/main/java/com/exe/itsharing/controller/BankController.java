package com.exe.itsharing.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.bank.BankDto;
import com.exe.itsharing.service.bank.BankService;

import lombok.RequiredArgsConstructor;

/** Danh sách ngân hàng (mã BIN) để chọn khi người dùng cập nhật thông tin thanh toán. */
@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.BANK)
public class BankController {
    private final BankService bankService;

    /** GET /api/bank — danh sách ngân hàng đã seed. */
    @GetMapping
    public List<BankDto> getBanks() {
        return bankService.findAll();
    }

    /** GET /api/bank/{bin} — thông tin một ngân hàng theo mã BIN. */
    @GetMapping("/{bin}")
    public BankDto getBank(@PathVariable String bin) {
        return bankService.findDtoByBin(bin);
    }
}
