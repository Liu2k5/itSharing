package com.exe.itsharing.repository.message;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.message.Message;

public interface MessageRepository extends JpaRepository<Message, Long> {

}
