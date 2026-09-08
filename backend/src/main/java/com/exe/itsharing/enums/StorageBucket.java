package com.exe.itsharing.enums;

public enum StorageBucket {
    OFFER("itsharing-offer"), 
    TASK("itsharing-task"), 
    EVIDENCE("itsharing-evidence"), 
    FORUM("itsharing-forum"), 
    PROFILE("itsharing-profile"),
    MESSAGE("itsharing-message");

    private final String name;
    StorageBucket(String name) {
        this.name = name;
    }
    public String getName() {
        return name;
    }
}
