package com.exe.itsharing.enums;

import com.exe.itsharing.config.Urls;

public enum NotificationUrl {
    ROLE_PERMISSION(Urls.ROLE_PERMISSION),
    SETTING(Urls.SETTING),
    TRADE_POST(Urls.TRADE_POST),
    APPLICATION(Urls.APPLICATION),
    TASK(Urls.TASK),
    EVIDENCE(Urls.EVIDENCE),
    DASHBOARD(Urls.DASHBOARD),
    NOTIFICATION(Urls.NOTIFICATION),
    REVIEW(Urls.REVIEW),
    COMPLAINT(Urls.COMPLAINT),
    USER_MANAGEMENT(Urls.USER_MANAGEMENT),
    TRADE(Urls.TRADE),
    CATEGORY_SKILL(Urls.CATEGORY_SKILL),
    USER(Urls.USER),
    MEMBER(Urls.MEMBER),
    CONVERSATION(Urls.CONVERSATION),
    PROJECT(Urls.PROJECT),
    RESOURCE(Urls.RESOURCE),
    FILE_STORAGE(Urls.FILE_STORAGE),
    FORUM(Urls.FORUM),
    BUDGET_HISTORY(Urls.BUDGET_HISTORY);


    private final String path;

    NotificationUrl(String path) {
        this.path = path;
    }

    public String getPath() {
        return path;
    }

}
