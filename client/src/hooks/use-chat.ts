import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Message } from '@shared/schema';

export function useChat(otherUserId: number | undefined) {
    const queryClient = useQueryClient();
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

    const queryKey = [`/api/messages/${otherUserId}`];

    // Fetch messages with polling if WS is down
    const { data: messages = [], isLoading } = useQuery<Message[]>({
        queryKey,
        enabled: !!otherUserId,
        refetchInterval: isWebSocketConnected ? false : 3000, // Poll every 3s if WS not connected
        // Ensure we don't flicker by keeping previous data while fetching
        placeholderData: (previousData) => previousData,
    });

    // WebSocket Connection
    const connectWebSocket = useCallback(() => {
        if (!otherUserId) return;

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        // Use window.location.host since Vite proxy might handle WS, 
        // but in local dev with split ports, we might need to point to 8080 explicitly.
        // However, server/index.ts handles WS on the same httpServer.
        const wsUrl = `${protocol}//${window.location.host}/ws`;

        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            console.log('Chat WebSocket connected');
            setIsWebSocketConnected(true);
            // Auth with server for WS
            ws.send(JSON.stringify({ type: 'AUTH' }));
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'NEW_MESSAGE') {
                // Invalidate query to refetch or manually push
                queryClient.invalidateQueries({ queryKey });
            }
        };

        ws.onclose = () => {
            console.log('Chat WebSocket disconnected, falling back to polling');
            setIsWebSocketConnected(false);
            setSocket(null);
            // Try to reconnect in 10 seconds
            reconnectTimeoutRef.current = setTimeout(connectWebSocket, 10000);
        };

        ws.onerror = (err) => {
            console.error('WebSocket Error:', err);
            ws.close();
        };

        setSocket(ws);
    }, [otherUserId, queryClient, queryKey]);

    useEffect(() => {
        connectWebSocket();
        return () => {
            if (socket) socket.close();
            if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
        };
    }, [otherUserId]);

    // Send Message Mutation
    const sendMessage = useMutation({
        mutationFn: async (content: string) => {
            if (!otherUserId) throw new Error("No recipient specified");
            const res = await apiRequest('POST', '/api/messages', {
                receiverId: otherUserId,
                content
            });
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey });
        }
    });

    return {
        messages,
        sendMessage: sendMessage.mutate,
        isSending: sendMessage.isPending,
        isLoading,
        isWebSocketConnected
    };
}
