package com.exe.itsharing.service;

import java.util.UUID;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

@Service
@RequiredArgsConstructor
public class FileStorageService {
    private final S3Client s3Client;

    public void upload(String bucketName, byte[] data) {
        String key = UUID.randomUUID().toString();
        s3Client.putObject(builder -> builder.bucket(bucketName).key(key).build(),
                RequestBody.fromBytes(data));
    }

    public void upload(String bucketName, String key, byte[] data) {
        s3Client.putObject(builder -> builder.bucket(bucketName).key(key).build(),
                RequestBody.fromBytes(data));
    }

    public ResponseInputStream<GetObjectResponse> download(String bucketName, String key) {
        return s3Client.getObject(
            GetObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
            .build());
    }

    public void delete(String bucketName, String key) {
        s3Client.deleteObject(builder -> builder.bucket(bucketName).key(key).build());
    }
}
