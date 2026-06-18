package com.exe.itsharing.repository.user;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.BucketHistory;

public interface BucketHistoryRepository extends JpaRepository<BucketHistory, Long> {

}
