package com.exe.itsharing.service.membership;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.membership.Plan;
import com.exe.itsharing.enums.entity.PlanEnum;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.membership.PlanRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PlanService implements EnumFit<Plan, PlanEnum> {
    private final PlanRepository planRepository;

    @Override
    public Plan get(PlanEnum planEnum) {
        return planRepository.findByCode(planEnum.name()).orElse(null);
    }

}
