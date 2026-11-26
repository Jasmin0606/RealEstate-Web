import { useEffect, useRef, useCallback } from 'react'
import * as signalR from '@microsoft/signalr'
import { useAuthStore } from '@/context/authStore'
import type { MessageDto } from '@/types'

// Connect directly to API — bypasses Vite proxy which breaks WebSocket upgrade
const HUB_URL = 'http://localhost:56547/hubs/chat'

export function useChatHub(
  conversationId: string | null,
  onMessage: (msg: MessageDto) => void
) {
  const { token }  = useAuthStore()
  const hubRef     = useRef<signalR.HubConnection | null>(null)
  const onMsgRef   = useRef(onMessage)

  useEffect(() => { onMsgRef.current = onMessage }, [onMessage])

  useEffect(() => {
    if (!token) {
      console.warn('[SignalR] No token — skipping connection')
      return
    }

    const hub = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => useAuthStore.getState().token ?? token,
        transport: signalR.HttpTransportType.WebSockets |
                   signalR.HttpTransportType.LongPolling,
        skipNegotiation: false,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(signalR.LogLevel.Information)
      .build()

    hub.on('ReceiveMessage', (msg: MessageDto) => {
      console.debug('[SignalR] Message received:', msg.id)
      onMsgRef.current(msg)
    })

    hub.onclose(err => console.warn('[SignalR] Closed', err?.message))
    hub.onreconnecting(err => console.warn('[SignalR] Reconnecting...', err?.message))
    hub.onreconnected(() => {
      console.debug('[SignalR] Reconnected')
      if (conversationId)
        hub.invoke('JoinConversation', conversationId).catch(console.error)
    })

    const start = async () => {
      try {
        await hub.start()
        console.debug('[SignalR] ✅ Connected')
        if (conversationId) {
          await hub.invoke('JoinConversation', conversationId)
          console.debug('[SignalR] Joined:', conversationId)
        }
      } catch (err) {
        console.error('[SignalR] ❌ Failed to connect:', err)
      }
    }

    start()
    hubRef.current = hub

    return () => {
      if (conversationId && hub.state === signalR.HubConnectionState.Connected)
        hub.invoke('LeaveConversation', conversationId).catch(() => {})
      hub.stop().catch(() => {})
      hubRef.current = null
    }
  }, [token])

  useEffect(() => {
    const hub = hubRef.current
    if (!hub || !conversationId) return
    if (hub.state === signalR.HubConnectionState.Connected)
      hub.invoke('JoinConversation', conversationId).catch(console.error)
  }, [conversationId])

  const sendMessage = useCallback((content: string) => {
    const hub = hubRef.current
    if (!hub || !conversationId) return
    if (hub.state === signalR.HubConnectionState.Connected) {
      hub.invoke('SendMessage', conversationId, content)
        .then(() => console.debug('[SignalR] ✅ Sent'))
        .catch(err => console.error('[SignalR] Send failed:', err))
    } else {
      console.warn('[SignalR] Cannot send — state:', hub.state)
    }
  }, [conversationId])

  const markAsRead = useCallback(() => {
    const hub = hubRef.current
    if (!hub || !conversationId) return
    if (hub.state === signalR.HubConnectionState.Connected)
      hub.invoke('MarkAsRead', conversationId).catch(console.error)
  }, [conversationId])

  return { sendMessage, markAsRead }
}
