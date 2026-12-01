package com.agromart.chat.service;

import com.agromart.chat.dto.*;
import com.agromart.chat.model.Conversation;
import com.agromart.chat.model.Message;
import com.agromart.chat.repository.ConversationRepository;
import com.agromart.chat.repository.MessageRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ChatService {
    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatService(ConversationRepository conversations, MessageRepository messages, SimpMessagingTemplate messagingTemplate) {
        this.conversations = conversations;
        this.messages = messages;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public ConversationResponse createOrGetConversation(UUID currentUser, UUID otherUser) {
        if (currentUser.equals(otherUser)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot start a chat with yourself");
        }
        UUID one = currentUser.compareTo(otherUser) < 0 ? currentUser : otherUser;
        UUID two = currentUser.compareTo(otherUser) < 0 ? otherUser : currentUser;
        Conversation c = conversations.findExact(one, two).orElseGet(() -> {
            Conversation created = new Conversation();
            created.setParticipantOne(one);
            created.setParticipantTwo(two);
            return conversations.save(created);
        });
        var last = messages.findTopByConversationIdOrderByCreatedAtDesc(c.getId());
        return new ConversationResponse(
                c.getId(),
                c.getParticipantOne().equals(currentUser) ? c.getParticipantTwo() : c.getParticipantOne(),
                last.map(Message::getContent).orElse(null),
                last.map(Message::getCreatedAt).orElse(null),
                messages.countByConversationIdAndReceiverIdAndReadAtIsNull(c.getId(), currentUser),
                c.getCreatedAt(),
                c.getUpdatedAt());
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> listConversations(UUID currentUser) {
        return conversations.findForUser(currentUser).stream().map(c -> {
            var last = messages.findTopByConversationIdOrderByCreatedAtDesc(c.getId());
            return new ConversationResponse(
                    c.getId(),
                    c.getParticipantOne().equals(currentUser) ? c.getParticipantTwo() : c.getParticipantOne(),
                    last.map(Message::getContent).orElse(null),
                    last.map(Message::getCreatedAt).orElse(null),
                    messages.countByConversationIdAndReceiverIdAndReadAtIsNull(c.getId(), currentUser),
                    c.getCreatedAt(),
                    c.getUpdatedAt());
        }).toList();
    }

    @Transactional(readOnly = true)
    public Page<MessageResponse> messages(UUID currentUser, UUID conversationId, int page, int size) {
        Conversation c = getConversationForUser(conversationId, currentUser);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Message> result = messages.findByConversationIdOrderByCreatedAtDesc(
                c.getId(), PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
        return result.map(MessageResponse::from);
    }

    @Transactional
    public MessageResponse sendMessage(UUID currentUser, UUID conversationId, SendMessageRequest request) {
        Conversation c = getConversationForUser(conversationId, currentUser);
        UUID receiver = c.getParticipantOne().equals(currentUser) ? c.getParticipantTwo() : c.getParticipantOne();
        String content = request.content().trim();
        if (content.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message cannot be empty");

        Message m = new Message();
        m.setConversation(c);
        m.setSenderId(currentUser);
        m.setReceiverId(receiver);
        m.setContent(content);
        Message saved = messages.save(m);
        c.touch();
        conversations.save(c);
        MessageResponse response = MessageResponse.from(saved);
        messagingTemplate.convertAndSendToUser(receiver.toString(), "/queue/messages", response);
        return response;
    }

    @Transactional
    public void markRead(UUID currentUser, UUID conversationId) {
        getConversationForUser(conversationId, currentUser);
        messages.markConversationRead(conversationId, currentUser, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public UnreadCountResponse unreadCount(UUID currentUser) {
        return new UnreadCountResponse(messages.countByReceiverIdAndReadAtIsNull(currentUser));
    }

    private Conversation getConversationForUser(UUID conversationId, UUID userId) {
        Conversation c = conversations.findById(conversationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found"));
        if (!c.getParticipantOne().equals(userId) && !c.getParticipantTwo().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not a participant in this conversation");
        }
        return c;
    }
}
