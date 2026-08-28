package com.exe.itsharing.repository.trade;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
// import org.springframework.data.jpa.repository.Query;

import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

public interface TradePostRepository extends JpaRepository<TradePost, Long> {

    List<TradePost> findByType(String typeCode);

    // @Query("""
    //     SELECT tp 
    //     FROM TradePost tp 
    //     LEFT JOIN FETCH tp.skill s
    //     WHERE tp.postType = :postTypeCode AND tp.type = :typeCode
    // """)
    List<TradePost> findByPostTypeAndType(TradePostType postTypeCode, TradeType typeCode);

    Optional<TradePost> findByProjectTask_Id(Long projectTaskId);

    boolean existsByConversation_Id(Long id);

}
