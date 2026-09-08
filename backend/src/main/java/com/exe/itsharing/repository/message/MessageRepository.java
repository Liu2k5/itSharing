package com.exe.itsharing.repository.message;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.message.Message;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findByConversation_Id(Long id);

    Page<Message> findByConversation_Id(Long id, Pageable pageable);

    Long countByConversation_Id(Long conversationId);

    /** Tin nhắn có đính kèm tài nguyên (để gỡ khỏi danh sách khi xóa resource). */
    List<Message> findByResource_Id(Long resourceId);

}
