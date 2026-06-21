package com.exe.itsharing.interfaces;
/**
 * Interface for mapping between an enum and its corresponding entity.
 *
 * @param <T> the type of the entity
 * @param <E> the type of the enum
 */
public interface EnumFit<T, E extends Enum<E>> {
    /**
     * Get the entity corresponding to the given enum value.
     * @param enumValue
     * @return
     */
    T get(E enumValue);
}
