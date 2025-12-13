import { Message, Conversation } from '../types';
import { mockProfiles } from './profiles';

const sampleMessages = [
  'Hi! How are you doing?',
  'I saw your profile and would love to connect.',
  'Your interests are quite similar to mine!',
  'Would you like to chat sometime?',
  'Thanks for connecting!',
  'I love traveling too. Where have you been recently?',
  'That sounds amazing!',
  'I would love to know more about you.',
  'What do you do in your free time?',
  'Nice to meet you!',
];

export function generateMessages(conversationId: string, count: number = 20): Message[] {
  const messages: Message[] = [];
  const now = Date.now();
  
  for (let i = 0; i < count; i++) {
    const isOwn = i % 3 !== 0;
    const messageTime = now - (count - i) * 300000;
    
    messages.push({
      id: `msg-${conversationId}-${i}`,
      conversationId,
      senderId: isOwn ? 'current-user' : `user-${i % 5}`,
      content: sampleMessages[i % sampleMessages.length],
      messageType: 'text',
      status: isOwn ? (['sent', 'delivered', 'read'][i % 3] as any) : 'read',
      isRead: !isOwn || i % 2 === 0,
      sentAt: new Date(messageTime),
    });
  }
  
  return messages;
}

export const mockConversations: Conversation[] = mockProfiles.slice(0, 8).map((profile, index) => {
  const messages = generateMessages(`conv-${index}`, 5);
  
  return {
    id: `conv-${index}`,
    participants: ['current-user', profile.userId],
    lastMessage: messages[messages.length - 1],
    unreadCount: index % 3,
    updatedAt: new Date(Date.now() - index * 3600000),
  };
});
