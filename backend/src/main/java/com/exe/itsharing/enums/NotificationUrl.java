package com.exe.itsharing.enums;

import com.exe.itsharing.config.Urls;

public enum NotificationUrl {
    HOME(Urls.HOME),
    ROLE_PERMISSION(Urls.ROLE_PERMISSION),
    SETTING(Urls.SETTING),
    TRADE_POST(Urls.TRADE_POST),
    APPLICATION(Urls.APPLICATION),
    TASK(Urls.TASK),
    EVIDENCE(Urls.EVIDENCE),
    NOTIFICATION(Urls.NOTIFICATION),
    REVIEW(Urls.REVIEW),
    USER_MANAGEMENT(Urls.USER_MANAGEMENT),
    TRADE(Urls.TRADE),
    CATEGORY_SKILL(Urls.CATEGORY_SKILL),
    USER(Urls.USER),
    MEMBER(Urls.MEMBER),
    CONVERSATION(Urls.CONVERSATION),
    PROJECT(Urls.PROJECT),
    PROJECT_TRACKING(Urls.PROJECT_TRACKING),
    RESOURCE(Urls.RESOURCE),
    FILE_STORAGE(Urls.FILE_STORAGE),
    FORUM(Urls.FORUM),
    MEMBERSHIP(Urls.MEMBERSHIP),
    BUDGET_HISTORY(Urls.NOTIFICATION); // Giữ enum để đọc dữ liệu cũ; dẫn về trang thông báo


    private final String path;

    NotificationUrl(String path) {
        this.path = path;
    }

    public String getPath() {
        return path;
    }

}
