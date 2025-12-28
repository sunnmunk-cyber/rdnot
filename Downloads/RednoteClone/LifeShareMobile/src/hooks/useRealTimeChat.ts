import { useState, useEffect, useCallback } from 'react';
import { wsService } from '../services/websocket';
import { useAuth } from '../context/AuthContext';

interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  sender?: {
    id: string;
    username: string;
    avatar?: string;
  };
}

interface TypingUser {
  id: string;
  username: string;
}

export function useRealTimeChat(conversationId: string | undefined) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!user?.id || !conversationId) return;

    // Connect and join room
    const initChat = async () => {
      try {
        await wsService.connect(user.id);
        wsService.joinRoom(`chat:${conversationId}`);
        setIsConnected(true);
      } catch (error) {
        console.error('Failed to connect to chat:', error);
      }
    };

    initChat();

    // Subscribe to new messages
    const unsubMessage = wsService.on('chat_message', (data: ChatMessage) => {
      if (data.conversationId === conversationId) {
        setMessages(prev => [...prev, data]);
      }
    });

    // Subscribe to typing indicators
    const unsubTyping = wsService.on('typing_start', (data: TypingUser & { conversationId: string }) => {
      if (data.conversationId === conversationId && data.id !== user.id) {
        setTypingUsers(prev => {
          if (prev.find(u => u.id === data.id)) return prev;
          return [...prev, { id: data.id, username: data.username }];
        });
      }
    });

    const unsubTypingStop = wsService.on('typing_stop', (data: { id: string; conversationId: string }) => {
      if (data.conversationId === conversationId) {
        setTypingUsers(prev => prev.filter(u => u.id !== data.id));
      }
    });

    // Connection status
    const unsubConnect = wsService.onConnect(() => setIsConnected(true));
    const unsubDisconnect = wsService.onDisconnect(() => setIsConnected(false));

    return () => {
      wsService.leaveRoom(`chat:${conversationId}`);
      unsubMessage();
      unsubTyping();
      unsubTypingStop();
      unsubConnect();
      unsubDisconnect();
    };
  }, [user?.id, conversationId]);

  const sendMessage = useCallback((content: string) => {
    if (!user?.id || !content.trim()) return;

    wsService.send('chat_message', {
      conversationId,
      senderId: user.id,
      content: content.trim(),
    });
  }, [conversationId, user?.id]);

  const startTyping = useCallback(() => {
    if (!user?.id) return;
    wsService.send('typing_start', {
      conversationId,
      id: user.id,
      username: user.username,
    });
  }, [conversationId, user]);

  const stopTyping = useCallback(() => {
    if (!user?.id) return;
    wsService.send('typing_stop', {
      conversationId,
      id: user.id,
    });
  }, [conversationId, user?.id]);

  return {
    messages,
    setMessages,
    typingUsers,
    isConnected,
    sendMessage,
    startTyping,
    stopTyping,
  };
}
