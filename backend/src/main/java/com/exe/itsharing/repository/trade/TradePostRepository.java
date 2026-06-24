package com.exe.itsharing.repository.trade;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.exe.itsharing.entity.trade.TradePost;

public interface TradePostRepository extends JpaRepository<TradePost, Long> {

    List<TradePost> findByType_Code(String typeCode);

    @Query("""
        SELECT tp 
        FROM TradePost tp 
        LEFT JOIN FETCH tp.skill s
        WHERE tp.postType.code = :postTypeCode AND tp.type.code = :typeCode
    """)
    List<TradePost> findByPostType_CodeAndType_Code(String postTypeCode, String typeCode);

    @Query("""
        SELECT tp 
        FROM TradePost tp 
        LEFT JOIN FETCH tp.skill s
        WHERE tp.postType.id = :postTypeId AND tp.type.id = :typeId
    """)
    List<TradePost> findByPostType_IdAndType_Id(Long postTypeId, Long typeId);

}
