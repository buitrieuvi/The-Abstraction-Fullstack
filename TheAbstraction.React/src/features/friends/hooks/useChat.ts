import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { HubConnectionBuilder, HubConnectionState, type HubConnection } from '@microsoft/signalr'
import { useAuth } from '@/features/auth/context'
import { API } from '@/lib/api'
import { friendService } from '../services/friendService'
import type { ChatMessage } from '../types'

const HUB_URL = `${API.replace(/\/api\/v1$/, '')}/hubs/chat`

export function useChat(friendId: string) {
  const { userId, token } = useAuth()
  const client = useQueryClient()
  const connectionRef = useRef<HubConnection | null>(null)
  const messages = useQuery({
    queryKey: ['social', 'messages', userId, friendId],
    queryFn: () => friendService.messages(token, friendId),
    enabled: Boolean(friendId),
  })
  const append = (message: ChatMessage) => {
    const otherId = message.senderId === userId ? message.recipientId : message.senderId
    client.setQueryData<ChatMessage[]>(['social', 'messages', userId, otherId], (current = []) =>
      current.some((item) => item.id === message.id) ? current : [...current, message],
    )
  }

  useEffect(() => {
    const connection = new HubConnectionBuilder()
      .withUrl(HUB_URL, { accessTokenFactory: () => token })
      .withAutomaticReconnect()
      .build()
    connection.on('MessageReceived', (message: ChatMessage) => {
      const otherId = message.senderId === userId ? message.recipientId : message.senderId
      client.setQueryData<ChatMessage[]>(['social', 'messages', userId, otherId], (current = []) =>
        current.some((item) => item.id === message.id) ? current : [...current, message],
      )
    })
    connectionRef.current = connection
    const started = connection.start().catch(() => undefined)
    return () => {
      connectionRef.current = null
      void started.then(() => connection.stop())
    }
  }, [client, token, userId])

  const send = useMutation({
    mutationFn: async (content: string) => {
      const connection = connectionRef.current
      if (connection?.state === HubConnectionState.Connected) await connection.invoke('SendMessage', friendId, content)
      else append(await friendService.send(token, friendId, content))
    },
  })
  return { messages, send }
}
