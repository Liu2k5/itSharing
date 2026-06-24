package com.exe.itsharing.repository.trade;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.TradePost;

public interface TradePostRepository extends JpaRepository<TradePost, Long> {

    List<TradePost> findByType_Name(String typeName);

    List<TradePost> findByPostType_NameAndType_Name(String postTypeName, String typeName);

}
