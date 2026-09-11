package com.exe.itsharing.service.bank;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.bank.BankDto;
import com.exe.itsharing.entity.bank.Bank;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.bank.BankRepository;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class BankService implements DtoMapping<Bank, BankDto> {
    private final BankRepository bankRepository;
    private final ValidationUtils validationUtils;

    @Override
    @Transactional
    public BankDto toDto(Bank entity) {
        if (entity == null) {
            return null;
        }
        return BankDto.builder()
                .bin(entity.getBin())
                .code(entity.getCode())
                .name(entity.getName())
                .shortName(entity.getShortName())
                .logo(entity.getLogo())
                .build();
    }

    @Override
    public Bank toEntity(BankDto dto) {
        if (dto == null) {
            return null;
        }
        return Bank.builder()
                .bin(dto.getBin())
                .code(dto.getCode())
                .name(dto.getName())
                .shortName(dto.getShortName())
                .logo(dto.getLogo())
                .build();
    }

    public List<BankDto> findAll() {
        return bankRepository.findAllByOrderByShortNameAsc().stream()
                .map(this::toDto)
                .toList();
    }

    public Bank findByBin(String bin) {
        if (bin == null) {
            return null;
        }
        return bankRepository.findById(bin).orElse(null);
    }

    public BankDto findDtoByBin(String bin) {
        return toDto(findByBin(bin));
    }

    /**
     * Kiểm tra CÚ PHÁP số tài khoản theo ngân hàng (không gọi API xác minh chủ tài khoản):
     * - Ngân hàng phải tồn tại trong danh sách (bin hợp lệ).
     * - Số tài khoản chỉ gồm chữ SỐ hoặc chữ cái A–Z (không dấu) và có độ dài 8–20 ký tự.
     *   (Hệ thống sẽ chuẩn hoá thành chữ HOA khi lưu.)
     */
    public void validateAccount(String bin, String accountNumber) {
        if (bin == null || bin.isBlank()) {
            throw new IllegalArgumentException("Vui lòng chọn ngân hàng");
        }
        if (findByBin(bin) == null) {
            throw new IllegalArgumentException("Ngân hàng không hợp lệ trong danh sách");
        }
        if (accountNumber == null || !accountNumber.matches("[0-9A-Za-z]{8,20}")) {
            throw new IllegalArgumentException("Số tài khoản phải gồm 8–20 ký tự (chỉ chữ số và chữ cái A-Z, không dấu)");
        }
    }

    /** Danh sách mã BIN của các ngân hàng phổ biến tại Việt Nam. */
    public void init() {
        if (bankRepository.count() > 0) {
            return;
        }
        // format: bin, code, shortName, name, logo url
        String[][] banks = {
            { "970415", "VTB", "VietinBank", "Ngân hàng TMCP Công Thương Việt Nam", "https://api.vietqr.io/img/VTB.png" },
            { "970436", "VCB", "Vietcombank", "Ngân hàng TMCP Ngoại Thương Việt Nam", "https://api.vietqr.io/img/VCB.png" },
            { "970418", "BIDV", "BIDV", "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam", "https://api.vietqr.io/img/BIDV.png" },
            { "970405", "AGRIBANK", "Agribank", "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam", "https://api.vietqr.io/img/AGRIBANK.png" },
            { "970454", "VPB", "VPBank", "Ngân hàng TMCP Việt Nam Thịnh Vượng", "https://api.vietqr.io/img/VPB.png" },
            { "970416", "ACB", "ACB", "Ngân hàng TMCP Á Châu", "https://api.vietqr.io/img/ACB.png" },
            { "970423", "TPB", "TPBank", "Ngân hàng TMCP Tiên Phong", "https://api.vietqr.io/img/TPB.png" },
            { "970422", "MBBank", "MBBank", "Ngân hàng TMCP Quân Đội", "https://api.vietqr.io/img/MBBank.png" },
            { "970437", "HDBank", "HDBank", "Ngân hàng TMCP Phát triển TPHCM", "https://api.vietqr.io/img/HDBank.png" },
            { "970458", "SACOMBANK", "Sacombank", "Ngân hàng TMCP Sài Gòn Thương Tín", "https://api.vietqr.io/img/SACOMBANK.png" },
            { "970443", "SHB", "SHB", "Ngân hàng TMCP Sài Gòn - Hà Nội", "https://api.vietqr.io/img/SHB.png" },
            { "970441", "VIB", "VIB", "Ngân hàng TMCP Quốc tế Việt Nam", "https://api.vietqr.io/img/VIB.png" },
            { "970426", "MSB", "MSB", "Ngân hàng TMCP Hàng Hải Việt Nam", "https://api.vietqr.io/img/MSB.png" },
            { "970431", "EIB", "Eximbank", "Ngân hàng TMCP Xuất Nhập Khẩu Việt Nam", "https://api.vietqr.io/img/EIB.png" },
            { "970432", "SCB", "SCB", "Ngân hàng TMCP Sài Gòn", "https://api.vietqr.io/img/SCB.png" },
            { "970449", "LPB", "LienVietPostBank", "Ngân hàng TMCP Bưu Điện Liên Việt", "https://api.vietqr.io/img/LPB.png" },
            { "970400", "OCB", "OCB", "Ngân hàng TMCP Phương Đông", "https://api.vietqr.io/img/OCB.png" },
            { "970448", "VAB", "VietABank", "Ngân hàng TMCP Việt Á", "https://api.vietqr.io/img/VAB.png" },
            { "970403", "NAB", "NamABank", "Ngân hàng TMCP Nam Á", "https://api.vietqr.io/img/NAB.png" },
            { "970406", "BAB", "BacABank", "Ngân hàng TMCP Bắc Á", "https://api.vietqr.io/img/BAB.png" },
            { "970425", "ABB", "ABBANK", "Ngân hàng TMCP An Bình", "https://api.vietqr.io/img/ABB.png" },
            { "970433", "BVB", "BaoVietBank", "Ngân hàng TMCP Bảo Việt", "https://api.vietqr.io/img/BVB.png" },
            { "970414", "VCCB", "VietCapitalBank", "Ngân hàng TMCP Bản Việt", "https://api.vietqr.io/img/VCCB.png" },
            { "970460", "OCEANBANK", "OceanBank", "Ngân hàng TMCP Đại Dương", "https://api.vietqr.io/img/OCEANBANK.png" },
            { "970438", "DONGABANK", "DongABank", "Ngân hàng TMCP Đông Á", "https://api.vietqr.io/img/DONGABANK.png" },
            { "970468", "KBank", "KienLongBank", "Ngân hàng TMCP Kiên Long", "https://api.vietqr.io/img/KBank.png" },
            { "970427", "PVCB", "PVcomBank", "Ngân hàng TMCP Đại Chúng Việt Nam", "https://api.vietqr.io/img/PVCB.png" },
            { "970429", "SEAB", "SeABank", "Ngân hàng TMCP Đông Nam Á", "https://api.vietqr.io/img/SEAB.png" },
            { "970419", "NCB", "NCB", "Ngân hàng TMCP Quốc Dân", "https://api.vietqr.io/img/NCB.png" },
            { "970462", "SGB", "SaigonBank", "Ngân hàng TMCP Sài Gòn Công Thương", "https://api.vietqr.io/img/SGB.png" },
            { "970424", "VRB", "VRB", "Ngân hàng Liên doanh Việt - Nga", "https://api.vietqr.io/img/VRB.png" },
            { "970470", "PGB", "PG Bank", "Ngân hàng TMCP Xăng dầu Petrolimex", "https://api.vietqr.io/img/PGB.png" },
            { "970439", "VNCB", "VNCB", "Ngân hàng TMCP Xây dựng Việt Nam", "https://api.vietqr.io/img/VNCB.png" },
            { "970472", "MBV", "MBV", "Ngân hàng TNHH MTV MB", "https://api.vietqr.io/img/MBV.png" },
        };

        List<Bank> entities = java.util.Arrays.stream(banks)
                .map(b -> Bank.builder()
                        .bin(b[0])
                        .code(b[1])
                        .shortName(b[2])
                        .name(b[3])
                        .logo(b[4])
                        .build())
                .toList();
        bankRepository.saveAll(entities);
        log.info("BankService.init: đã seed {} ngân hàng.", entities.size());
    }
}
