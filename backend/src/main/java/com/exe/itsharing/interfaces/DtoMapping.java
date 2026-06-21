package com.exe.itsharing.interfaces;

public interface DtoMapping<E, D> {
    D toDto(E entity);
    E toEntity(D dto);
}
