import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { chatApi } from '@/api/services'
import { useAuthStore } from '@/context/authStore'
import { useChatHub } from '@/hooks/useChatHub'
import { timeAgo } from '@/utils'
import type { MessageDto } from '@/types'
import './ChatPage.css'

export function ChatPage() {
  const { conversationId }  = useParams<{ conversationId?: string }>()
  const navigate            = useNavigate()
  const { user }            = useAuthStore()
  const queryClient         = useQueryClient()
  const [messages, setMessages] = useState<MessageDto[]>([])
  const [input, setInput]   = useState('')
  const bottomRef           = useRef<HTMLDivElement>(null)
  const inputRef            = useRef<HTMLInputElement>(null)

  // Load conversations list
  const { data: conversations, isLoading: loadingConvos } = useQuery({
    queryKey: ['conversations'],
    queryFn:  chatApi.getConversations,
    refetchInterval: 30_000, // Refresh every 30s for unread counts
  })

  // Load message history when conversation changes
  const { data: history, isLoading: loadingMessages } = useQuery({
    queryKey: ['messages', conversationId],
    queryFn:  () => chatApi.getMessages(conversationId!, { page: 1, pageSize: 50 }),
    enabled:  !!conversationId,
  })

  // Set messages from history
  useEffect(() => {
    if (history) setMessages(history)
  }, [history])

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input when conversation changes
  useEffect(() => {
    if (conversationId) inputRef.current?.focus()
  }, [conversationId])

  // Handle incoming real-time messages
  const handleNewMessage = useCallback((msg: MessageDto) => {
    setMessages(prev => {
      // Avoid duplicate messages
      if (prev.some(m => m.id === msg.id)) return prev
      return [...prev, msg]
    })
    // Refresh conversations list to update last message + unread count
    queryClient.invalidateQueries({ queryKey: ['conversations'] })
    // Scroll to bottom
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }, [queryClient])

  const { sendMessage, markAsRead } = useChatHub(
    conversationId ?? null,
    handleNewMessage
  )

  // Mark as read when conversation is opened
  useEffect(() => {
    if (conversationId && messages.length > 0) {
      markAsRead()
    }
  }, [conversationId, messages.length, markAsRead])

  const handleSend = () => {
    const content = input.trim()
    if (!content || !conversationId) return
    sendMessage(content)
    setInput('')
    inputRef.current?.focus()
  }

  const activeConvo = conversations?.find(c => c.id === conversationId)

  return (
    <div className="page chat-page">
      <div className="chat-page__layout">

        {/* Sidebar — conversation list */}
        <aside className="chat-page__sidebar">
          <div className="chat-page__sidebar-header">
            <h2>Messages</h2>
          </div>
          <div className="chat-page__convo-list">
            {loadingConvos && (
              <div style={{ padding: '24px', textAlign: 'center' }}>
                <div className="spinner" />
              </div>
            )}
            {!loadingConvos && conversations?.length === 0 && (
              <div className="empty-state" style={{ padding: '32px 16px' }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                <h3>No messages yet</h3>
                <p style={{ fontSize: '13px' }}>Start a conversation from a property listing</p>
              </div>
            )}
            {conversations?.map(c => (
              <button
                key={c.id}
                className={`chat-page__convo ${c.id === conversationId ? 'chat-page__convo--active' : ''}`}
                onClick={() => navigate(`/chat/${c.id}`)}
              >
                <div className="chat-page__convo-avatar">
                  {c.otherUserName.charAt(0).toUpperCase()}
                </div>
                <div className="chat-page__convo-info">
                  <div className="chat-page__convo-top">
                    <span className="chat-page__convo-name">{c.otherUserName}</span>
                    {c.lastMessageAt && (
                      <span className="chat-page__convo-time">{timeAgo(c.lastMessageAt)}</span>
                    )}
                  </div>
                  <p className="chat-page__convo-prop">{c.propertyTitle}</p>
                  {c.lastMessage && (
                    <p className="chat-page__convo-last">{c.lastMessage}</p>
                  )}
                </div>
                {c.unreadCount > 0 && (
                  <span className="chat-page__unread">{c.unreadCount}</span>
                )}
              </button>
            ))}
          </div>
        </aside>

        {/* Main chat area */}
        <main className="chat-page__main">
          {!conversationId ? (
            <div className="empty-state chat-page__empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <h3>Select a conversation</h3>
              <p>Choose a conversation from the left to start messaging</p>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="chat-page__header">
                <div className="chat-page__header-avatar">
                  {activeConvo?.otherUserName.charAt(0).toUpperCase() ?? '?'}
                </div>
                <div>
                  <p className="chat-page__header-name">{activeConvo?.otherUserName}</p>
                  <p className="chat-page__header-prop">{activeConvo?.propertyTitle}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="chat-page__messages">
                {loadingMessages ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '32px' }}>
                    <div className="spinner spinner--lg" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="empty-state" style={{ flex: 1 }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <h3>No messages yet</h3>
                    <p>Send a message to start the conversation</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`chat-page__msg ${
                        msg.senderId === user?.id
                          ? 'chat-page__msg--mine'
                          : 'chat-page__msg--theirs'
                      }`}
                    >
                      <div className="chat-page__bubble">{msg.content}</div>
                      <span className="chat-page__msg-time">{timeAgo(msg.sentAt)}</span>
                    </div>
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="chat-page__input-area">
                <input
                  ref={inputRef}
                  className="chat-page__input"
                  placeholder="Type a message..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  maxLength={2000}
                />
                <button
                  className="btn btn-primary chat-page__send"
                  onClick={handleSend}
                  disabled={!input.trim()}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
