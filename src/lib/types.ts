export type MessageRole = 'user' | 'avi';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface ConversationRow {
  id: string;
  session_id: string;
  role: MessageRole;
  content: string;
  created_at: string;
}
