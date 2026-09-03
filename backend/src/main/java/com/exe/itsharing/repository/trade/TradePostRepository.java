package com.exe.itsharing.repository.trade;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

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
    Page<TradePost> findByPostTypeAndType(TradePostType postTypeCode, TradeType typeCode, Pageable pageable);

    @Query(value = """
            SELECT post
            FROM TradePost post
            LEFT JOIN post.skill skill
            LEFT JOIN UserSkill userSkill ON userSkill.skill = skill
                AND userSkill.user.username = :username
            WHERE post.postType = :postTypeCode
                AND post.type = :typeCode
            GROUP BY post
            ORDER BY COUNT(userSkill.id) DESC, post.createdAt DESC, post.id DESC
            """,
            countQuery = """
            SELECT COUNT(post)
            FROM TradePost post
            WHERE post.postType = :postTypeCode
                AND post.type = :typeCode
            """)
    Page<TradePost> findByPostTypeAndTypePrioritized(
            TradePostType postTypeCode,
            TradeType typeCode,
            String username,
            Pageable pageable);

    List<TradePost> findByProjectTask_IdOrderByIdDesc(Long projectTaskId);

    boolean existsByConversation_Id(Long id);

}
