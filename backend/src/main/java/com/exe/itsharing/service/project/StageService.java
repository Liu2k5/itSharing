package com.exe.itsharing.service.project;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.project.Stage;
import com.exe.itsharing.enums.entity.StageEnum;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.project.StageRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StageService implements EnumFit<Stage, StageEnum> {
    private final StageRepository stageRepository;

    @Override
    public Stage get(StageEnum stageEnum) {
        return stageRepository.findByCode(stageEnum.name()).orElse(null);
    }

    public Stage findById(Long stageId) {
        return stageRepository.findById(stageId).orElse(null);
    }

}
