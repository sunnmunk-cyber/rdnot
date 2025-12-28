import { useState, useEffect, useCallback } from 'react';
import { wsService } from '../services/websocket';
import { useAuth } from '../context/AuthContext';

interface StreamChatMessage {
  id: string;
  streamId: string;
  userId: string;
  username: string;
  avatar?: string;
  message: string;
  type: 'message' | 'gift' | 'join' | 'leave' | 'system';
  giftType?: string;
  giftAmount?: number;
  createdAt: string;
}

interface StreamStats {
  viewerCount: number;
  likeCount: number;
  giftCount: number;
}

interface StreamViewer {
  id: string;
  username: string;
  avatar?: string;
}

export function useLiveStream(streamId: string) {
  const { user } = useAuth();
  const [chatMessages, setChatMessages] = useState<StreamChatMessage[]>([]);
  const [stats, setStats] = useState<StreamStats>({ viewerCount: 0, likeCount: 0, giftCount: 0 });
  const [viewers, setViewers] = useState<StreamViewer[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!user?.id || !streamId) return;

    const initStream = async () => {
      try {
        await wsService.connect(user.id);
        wsService.joinRoom(`stream:${streamId}`);
        setIsConnected(true);

        // Announce join
        wsService.send('stream_join', {
          streamId,
          userId: user.id,
          username: user.username,
          avatar: user.avatar,
        });
      } catch (error) {
        console.error('Failed to connect to stream:', error);
      }
    };

    initStream();

    // Chat messages
    const unsubChat = wsService.on('stream_chat', (data: StreamChatMessage) => {
      if (data.streamId === streamId) {
        setChatMessages(prev => [...prev.slice(-100), data]); // Keep last 100
      }
    });

    // Stats updates
    const unsubStats = wsService.on('stream_stats', (data: StreamStats & { streamId: string }) => {
      if (data.streamId === streamId) {
        setStats({ viewerCount: data.viewerCount, likeCount: data.likeCount, giftCount: data.giftCount });
      }
    });

    // Viewer join/leave
    const unsubViewerJoin = wsService.on('stream_viewer_join', (data: StreamViewer & { streamId: string }) => {
      if (data.streamId === streamId) {
        setViewers(prev => [...prev, { id: data.id, username: data.username, avatar: data.avatar }]);
      }
    });

    const unsubViewerLeave = wsService.on('stream_viewer_leave', (data: { id: string; streamId: string }) => {
      if (data.streamId === streamId) {
        setViewers(prev => prev.filter(v => v.id !== data.id));
      }
    });

    // Stream status
    const unsubStatus = wsService.on('stream_status', (data: { streamId: string; isLive: boolean }) => {
      if (data.streamId === streamId) {
        setIsLive(data.isLive);
      }
    });

    // Connection
    const unsubConnect = wsService.onConnect(() => setIsConnected(true));
    const unsubDisconnect = wsService.onDisconnect(() => setIsConnected(false));

    return () => {
      // Announce leave
      wsService.send('stream_leave', { streamId, userId: user.id });
      wsService.leaveRoom(`stream:${streamId}`);
      unsubChat();
      unsubStats();
      unsubViewerJoin();
      unsubViewerLeave();
      unsubStatus();
      unsubConnect();
      unsubDisconnect();
    };
  }, [user?.id, streamId]);

  const sendChat = useCallback((message: string, type: 'message' | 'gift' = 'message', giftType?: string) => {
    if (!user?.id || !message.trim()) return;

    wsService.send('stream_chat', {
      streamId,
      userId: user.id,
      username: user.username,
      avatar: user.avatar,
      message: message.trim(),
      type,
      giftType,
    });
  }, [streamId, user]);

  const sendLike = useCallback(() => {
    if (!user?.id) return;
    wsService.send('stream_like', { streamId, userId: user.id });
  }, [streamId, user?.id]);

  const sendGift = useCallback((giftType: string, amount: number) => {
    if (!user?.id) return;
    wsService.send('stream_gift', {
      streamId,
      userId: user.id,
      username: user.username,
      giftType,
      amount,
    });
  }, [streamId, user]);

  return {
    chatMessages,
    stats,
    viewers,
    isConnected,
    isLive,
    sendChat,
    sendLike,
    sendGift,
  };
}
