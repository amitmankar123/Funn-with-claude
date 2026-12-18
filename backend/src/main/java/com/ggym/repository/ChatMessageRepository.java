package com.ggym.repository;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ggym.entity.ChatMessage;
import com.ggym.entity.Role;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByMemberIdOrderByIdAsc(Long memberId);

    /** The newest message of every conversation. */
    @Query("select m from ChatMessage m join fetch m.member where m.id in "
            + "(select max(m2.id) from ChatMessage m2 group by m2.member.id) order by m.id desc")
    List<ChatMessage> findLatestPerConversation();

    /** Unread counts per member for messages written by the given side. */
    @Query("select m.member.id, count(m) from ChatMessage m "
            + "where m.senderRole = :sender and m.readAt is null group by m.member.id")
    List<Object[]> countUnreadBySender(@Param("sender") Role sender);

    long countByMemberIdAndSenderRoleAndReadAtIsNull(Long memberId, Role senderRole);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update ChatMessage m set m.readAt = :at, m.deliveredAt = coalesce(m.deliveredAt, :at) "
            + "where m.member.id = :memberId and m.senderRole = :sender and m.readAt is null")
    int markRead(@Param("memberId") Long memberId, @Param("sender") Role sender, @Param("at") Instant at);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update ChatMessage m set m.deliveredAt = :at "
            + "where m.member.id = :memberId and m.senderRole = :sender and m.deliveredAt is null")
    int markDelivered(@Param("memberId") Long memberId, @Param("sender") Role sender, @Param("at") Instant at);

    @Query("select distinct m.member.id from ChatMessage m where m.senderRole = :sender and m.deliveredAt is null")
    List<Long> membersWithUndelivered(@Param("sender") Role sender);

    void deleteByMemberId(Long memberId);
}
