package com.exe.itsharing.repository.membership;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.membership.UserMembership;
import com.exe.itsharing.entity.membership.UserMembershipId;

public interface UserMembershipRepository extends JpaRepository<UserMembership, UserMembershipId> {

}
