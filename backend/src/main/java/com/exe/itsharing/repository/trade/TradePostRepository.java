package com.exe.itsharing.repository.trade;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

public interface TradePostRepository extends JpaRepository<TradePost, Long> {

    /** Bài đăng đang dùng tài nguyên này làm ẢNH MINH HỌA (để gỡ tham chiếu khi xóa tệp). */
    List<TradePost> findByImage_Id(Long resourceId);

    List<TradePost> findByType(String typeCode);

    /** Bài đăng của một người dùng theo loại giao dịch (tab "Bài của tôi"). */
    List<TradePost> findByUser_UsernameAndTypeOrderByCreatedAtDescIdDesc(String username, TradeType type);

    // @Query("""
    //     SELECT tp 
    //     FROM TradePost tp 
    //     LEFT JOIN FETCH tp.skill s
    //     WHERE tp.postType = :postTypeCode AND tp.type = :typeCode
    // """)
    Page<TradePost> findByPostTypeAndTypeAndApprovedTrue(TradePostType postTypeCode, TradeType typeCode, Pageable pageable);

    /**
     * Như trên nhưng NẠP SẴN các quan hệ to-one (user/image/projectTask/project/conversation)
     * để tránh N+1 khi map DTO.
     * KHÔNG đưa `skill` (collection) vào EntityGraph vì sẽ khiến Hibernate phân trang trong bộ nhớ;
     * collection này được gộp bằng {@code hibernate.default_batch_fetch_size}.
     */
    @EntityGraph(attributePaths = { "user", "image", "projectTask", "projectTask.project", "conversation" })
    @Query(value = """
            SELECT post
            FROM TradePost post
            WHERE post.postType = :postTypeCode
                AND post.type = :typeCode
                AND post.approved = true
            """,
            countQuery = """
            SELECT COUNT(post)
            FROM TradePost post
            WHERE post.postType = :postTypeCode
                AND post.type = :typeCode
                AND post.approved = true
            """)
    Page<TradePost> findByPostTypeAndTypeAndApprovedTrueWithRelations(
            @Param("postTypeCode") TradePostType postTypeCode,
            @Param("typeCode") TradeType typeCode,
            Pageable pageable);

    @Query(value = """
            SELECT post
            FROM TradePost post
            LEFT JOIN post.skill skill
            LEFT JOIN UserSkill userSkill ON userSkill.skill = skill
                AND userSkill.user.username = :username
            WHERE post.postType = :postTypeCode
                AND post.type = :typeCode
                AND post.approved = true
            GROUP BY post
            ORDER BY COUNT(userSkill.id) DESC, post.createdAt DESC, post.id DESC
            """,
            countQuery = """
            SELECT COUNT(post)
            FROM TradePost post
            WHERE post.postType = :postTypeCode
                AND post.type = :typeCode
                AND post.approved = true
            """)
    Page<TradePost> findByPostTypeAndTypePrioritized(
            TradePostType postTypeCode,
            TradeType typeCode,
            String username,
            Pageable pageable);

    /** Danh sách bài đăng chờ duyệt (chưa duyệt và chưa đóng). */
    @Query("""
            SELECT post
            FROM TradePost post
            WHERE (post.approved IS NULL OR post.approved = false)
                AND (post.closed IS NULL OR post.closed = false)
            ORDER BY post.createdAt DESC, post.id DESC
            """)
    List<TradePost> findPendingByOrderByCreatedAtDescIdDesc();

    List<TradePost> findByProjectTask_IdOrderByIdDesc(Long projectTaskId);

    boolean existsByConversation_Id(Long id);

    /** Số bài đăng giao dịch của người dùng từ một mốc thời gian (dùng cho hạn mức theo tháng). */
    long countByUser_UsernameAndCreatedAtGreaterThanEqual(String username, java.time.LocalDateTime from);

    /** Số bài đăng ĐÃ TẠO theo chiều giao dịch (REQUEST / OFFER) — dùng cho thống kê công khai. */
    long countByPostType(TradePostType postType);

    /** Số bài đăng còn hiệu lực theo loại (đã duyệt và chưa đóng). */
    @Query("""
            SELECT COUNT(post)
            FROM TradePost post
            WHERE post.type = :type
                AND post.approved = true
                AND (post.closed = false OR post.closed IS NULL)
            """)
    long countActiveByType(@Param("type") TradeType type);

    /** Tìm kiếm bài đăng đã duyệt theo loại & từ khóa (title hoặc content). */
    @Query(value = """
            SELECT post
            FROM TradePost post
            WHERE post.postType = :postType
                AND post.type = :type
                AND post.approved = true
                AND (LOWER(post.title) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(post.content) LIKE LOWER(CONCAT('%', :q, '%')))
            ORDER BY post.createdAt DESC, post.id DESC
            """,
            countQuery = """
            SELECT COUNT(post)
            FROM TradePost post
            WHERE post.postType = :postType
                AND post.type = :type
                AND post.approved = true
                AND (LOWER(post.title) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(post.content) LIKE LOWER(CONCAT('%', :q, '%')))
            """)
    Page<TradePost> searchByPostTypeAndType(
            TradePostType postType, TradeType type, @Param("q") String q, Pageable pageable);

}
