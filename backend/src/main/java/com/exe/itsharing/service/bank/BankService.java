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
        List<Bank> entities = java.util.Arrays.stream(BANK_CATALOG)
                .map(b -> Bank.builder()
                        .bin(b[0])
                        .code(b[1])
                        .shortName(b[2])
                        .name(b[3])
                        .logo(logoUrl(b[1]))
                        .build())
                .toList();
        try {
            bankRepository.saveAll(entities);
            log.info("BankService.init: đã seed {} ngân hàng.", entities.size());
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi khởi tạo danh sách ngân hàng: " + e.getMessage(), e);
        }
    }

    /**
     * Đồng bộ lại danh mục ngân hàng theo dữ liệu chuẩn (idempotent, chạy mỗi lần khởi động):
     * - Sửa code / shortName / name / logo cho các dòng đã có (logo cũ trỏ tới
     *   api.vietqr.io/img/... đã ngừng hoạt động → chuyển sang CDN cdn.vietqr.io).
     * - Thêm những ngân hàng còn thiếu và xoá những BIN không còn trong danh mục chuẩn.
     */
    @Transactional
    public void syncCatalog() {
        java.util.Map<String, Bank> existing = bankRepository.findAll().stream()
                .filter(b -> b.getBin() != null)
                .collect(java.util.stream.Collectors.toMap(Bank::getBin, b -> b, (a, b) -> a));

        List<Bank> toSave = new java.util.ArrayList<>();
        for (String[] row : BANK_CATALOG) {
            Bank bank = existing.remove(row[0]);
            String logo = logoUrl(row[1]);
            if (bank == null) {
                toSave.add(Bank.builder()
                        .bin(row[0]).code(row[1]).shortName(row[2]).name(row[3]).logo(logo)
                        .build());
            } else if (!row[1].equals(bank.getCode())
                    || !row[2].equals(bank.getShortName())
                    || !row[3].equals(bank.getName())
                    || !logo.equals(bank.getLogo())) {
                bank.setCode(row[1]);
                bank.setShortName(row[2]);
                bank.setName(row[3]);
                bank.setLogo(logo);
                toSave.add(bank);
            }
        }
        try {
            if (!toSave.isEmpty()) {
                bankRepository.saveAll(toSave);
                log.info("BankService.syncCatalog: đã cập nhật {} ngân hàng.", toSave.size());
            }
            // Xoá các BIN cũ/không còn trong danh mục chuẩn để ô chọn không hiển thị ngân hàng sai
            if (!existing.isEmpty()) {
                bankRepository.deleteAll(existing.values());
                log.info("BankService.syncCatalog: đã xoá {} ngân hàng không còn trong danh mục.",
                        existing.size());
            }
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi đồng bộ danh mục ngân hàng: " + e.getMessage(), e);
        }
    }

    /** URL logo chuẩn của ngân hàng theo mã code (CDN VietQR). */
    private static String logoUrl(String code) {
        // Một số mã của VietQR chứa dấu cách/gạch (vd "NHB HN", "IBK - HN") → loại bỏ để URL hợp lệ
        String safeCode = code == null ? "" : code.replaceAll("[^0-9A-Za-z]", "");
        return "https://cdn.vietqr.io/img/" + safeCode + ".png";
    }

    /**
     * Danh mục ngân hàng chuẩn theo VietQR (nguồn: https://api.vietqr.io/v2/banks).
     * Mỗi dòng: { BIN, code, shortName, name } — logo được suy ra từ code qua {@link #logoUrl(String)}.
     */
    private static final String[][] BANK_CATALOG = {
            { "422589", "CIMB", "CIMB", "Ngân hàng TNHH MTV CIMB Việt Nam" },
            { "458761", "HSBC", "HSBC", "Ngân hàng TNHH MTV HSBC (Việt Nam)" },
            { "533948", "CITIBANK", "Citibank", "Ngân hàng Citibank, N.A. - Chi nhánh Hà Nội" },
            { "546034", "CAKE", "CAKE", "TMCP Việt Nam Thịnh Vượng - Ngân hàng số CAKE by VPBank" },
            { "546035", "Ubank", "Ubank", "TMCP Việt Nam Thịnh Vượng - Ngân hàng số Ubank by VPBank" },
            { "668888", "KBank", "KBank", "Ngân hàng Đại chúng TNHH Kasikornbank" },
            { "796500", "DBS", "DBSBank", "DBS Bank Ltd - Chi nhánh Thành phố Hồ Chí Minh" },
            { "801011", "NHB HN", "Nonghyup", "Ngân hàng Nonghyup - Chi nhánh Hà Nội" },
            { "963388", "TIMO", "Timo", "Ngân hàng số Timo by Ban Viet Bank" },
            { "970400", "SGICB", "SaigonBank", "Ngân hàng TMCP Sài Gòn Công Thương" },
            { "970403", "STB", "Sacombank", "Ngân hàng TMCP Sài Gòn Thương Tín" },
            { "970405", "VBA", "Agribank", "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam" },
            { "970406", "Vikki", "Vikki", "Ngân hàng TNHH MTV Số Vikki" },
            { "970407", "TCB", "Techcombank", "Ngân hàng TMCP Kỹ thương Việt Nam" },
            { "970408", "GPB", "GPBank", "Ngân hàng Thương mại TNHH MTV Dầu Khí Toàn Cầu" },
            { "970409", "BAB", "BacABank", "Ngân hàng TMCP Bắc Á" },
            { "970410", "SCVN", "StandardChartered", "Ngân hàng TNHH MTV Standard Chartered Bank Việt Nam" },
            { "970412", "PVCB", "PVcomBank", "Ngân hàng TMCP Đại Chúng Việt Nam" },
            { "970414", "MBV", "MBV", "Ngân hàng TNHH MTV Việt Nam Hiện Đại" },
            { "970415", "ICB", "VietinBank", "Ngân hàng TMCP Công thương Việt Nam" },
            { "970416", "ACB", "ACB", "Ngân hàng TMCP Á Châu" },
            { "970418", "BIDV", "BIDV", "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam" },
            { "970419", "NCB", "NCB", "Ngân hàng TMCP Quốc Dân" },
            { "970421", "VRB", "VRB", "Ngân hàng Liên doanh Việt - Nga" },
            { "970422", "MB", "MBBank", "Ngân hàng TMCP Quân đội" },
            { "970423", "TPB", "TPBank", "Ngân hàng TMCP Tiên Phong" },
            { "970424", "SHBVN", "ShinhanBank", "Ngân hàng TNHH MTV Shinhan Việt Nam" },
            { "970425", "ABB", "ABBANK", "Ngân hàng TMCP An Bình" },
            { "970426", "MSB", "MSB", "Ngân hàng TMCP Hàng Hải Việt Nam" },
            { "970427", "VAB", "VietABank", "Ngân hàng TMCP Việt Á" },
            { "970428", "NAB", "NamABank", "Ngân hàng TMCP Nam Á" },
            { "970429", "SCB", "SCB", "Ngân hàng TMCP Sài Gòn" },
            { "970430", "PGB", "PGBank", "Ngân hàng TMCP Thịnh vượng và Phát triển" },
            { "970431", "EIB", "Eximbank", "Ngân hàng TMCP Xuất Nhập khẩu Việt Nam" },
            { "970432", "VPB", "VPBank", "Ngân hàng TMCP Việt Nam Thịnh Vượng" },
            { "970433", "VIETBANK", "VietBank", "Ngân hàng TMCP Việt Nam Thương Tín" },
            { "970434", "IVB", "IndovinaBank", "Ngân hàng TNHH Indovina" },
            { "970436", "VCB", "Vietcombank", "Ngân hàng TMCP Ngoại Thương Việt Nam" },
            { "970437", "HDB", "HDBank", "Ngân hàng TMCP Phát triển Thành phố Hồ Chí Minh" },
            { "970438", "BVB", "BaoVietBank", "Ngân hàng TMCP Bảo Việt" },
            { "970439", "PBVN", "PublicBank", "Ngân hàng TNHH MTV Public Việt Nam" },
            { "970440", "SEAB", "SeABank", "Ngân hàng TMCP Đông Nam Á" },
            { "970441", "VIB", "VIB", "Ngân hàng TMCP Quốc tế Việt Nam" },
            { "970442", "HLBVN", "HongLeong", "Ngân hàng TNHH MTV Hong Leong Việt Nam" },
            { "970443", "SHB", "SHB", "Ngân hàng TMCP Sài Gòn - Hà Nội" },
            { "970444", "CBB", "CBBank", "Ngân hàng Thương mại TNHH MTV Xây dựng Việt Nam" },
            { "970446", "COOPBANK", "COOPBANK", "Ngân hàng Hợp tác xã Việt Nam" },
            { "970448", "OCB", "OCB", "Ngân hàng TMCP Phương Đông" },
            { "970449", "LPB", "LPBank", "Ngân hàng TMCP Lộc Phát Việt Nam" },
            { "970452", "KLB", "KienLongBank", "Ngân hàng TMCP Kiên Long" },
            { "970454", "VCCB", "VietCapitalBank", "Ngân hàng TMCP Bản Việt" },
            { "970455", "IBK - HN", "IBKHN", "Ngân hàng Công nghiệp Hàn Quốc - Chi nhánh Hà Nội" },
            { "970456", "IBK - HCM", "IBKHCM", "Ngân hàng Công nghiệp Hàn Quốc - Chi nhánh TP. Hồ Chí Minh" },
            { "970457", "WVN", "Woori", "Ngân hàng TNHH MTV Woori Việt Nam" },
            { "970458", "UOB", "UnitedOverseas", "Ngân hàng United Overseas - Chi nhánh TP. Hồ Chí Minh" },
            { "970462", "KBHN", "KookminHN", "Ngân hàng Kookmin - Chi nhánh Hà Nội" },
            { "970463", "KBHCM", "KookminHCM", "Ngân hàng Kookmin - Chi nhánh Thành phố Hồ Chí Minh" },
            { "970466", "KEBHANAHCM", "KEBHanaHCM", "Ngân hàng KEB Hana - Chi nhánh TP. Hồ Chí Minh" },
            { "970467", "KEBHANAHN", "KEBHANAHN", "Ngân hàng KEB Hana - Chi nhánh Hà Nội" },
            { "971005", "VTLMONEY", "ViettelMoney", "Tổng Công ty Dịch vụ số Viettel - Chi nhánh tập đoàn công nghiệp viễn thông Quân Đội" },
            { "971011", "VNPTMONEY", "VNPTMoney", "VNPT Money" },
            { "971025", "momo", "MoMo", "CTCP Dịch Vụ Di Động Trực Tuyến" },
            { "971133", "PVDB", "PVcomBank Pay", "Ngân hàng TMCP Đại Chúng Việt Nam - Ngân hàng số" },
            { "977777", "MAFC", "MAFC", "Công ty Tài chính TNHH MTV Mirae Asset (Việt Nam)" },
            { "999888", "VBSP", "VBSP", "Ngân hàng Chính sách Xã hội" },
    };
}
