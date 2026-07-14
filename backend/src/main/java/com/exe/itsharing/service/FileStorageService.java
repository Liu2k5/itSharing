package com.exe.itsharing.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Request;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;

@Service
@RequiredArgsConstructor
public class FileStorageService {
    private final S3Client s3Client;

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

    public List<S3ObjectSummary> listObjects(String bucketName) {
        ListObjectsV2Request req = ListObjectsV2Request.builder()
                .bucket(bucketName)
                .build();
        ListObjectsV2Response res = s3Client.listObjectsV2(req);
        return res.contents().stream()
                .map(obj -> new S3ObjectSummary(obj.key(), obj.size(), obj.lastModified()))
                .collect(Collectors.toList());
    }

    public record S3ObjectSummary(String key, long size, java.time.Instant lastModified) {}
}
