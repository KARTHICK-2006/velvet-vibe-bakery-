import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X, User } from "lucide-react";
import { useChat } from "@/hooks/use-chat";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";

export function ChatBox({ otherUserId, otherUsername, onClose }: {
    otherUserId: number,
    otherUsername: string,
    onClose?: () => void
}) {
    const { user } = useAuth();
    const { messages, sendMessage, isSending, isWebSocketConnected } = useChat(otherUserId);
    const [input, setInput] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    const lastMessageIdRef = useRef<number | null>(null);

    useEffect(() => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage && lastMessage.id !== lastMessageIdRef.current) {
            lastMessageIdRef.current = lastMessage.id;
            if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
        }
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isSending) return;
        sendMessage(input);
        setInput("");
    };

    return (
        <div className="flex flex-col h-[500px] w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl overflow-hidden glass-effect">
            {/* Header */}
            <div className="p-4 bg-primary text-primary-foreground flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                        <User className="w-4 h-4" />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm">{otherUsername}</h3>
                        <p className="text-[10px] opacity-80 flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${isWebSocketConnected ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'}`}></span>
                            {isWebSocketConnected ? 'Real-time' : 'Polling...'}
                        </p>
                    </div>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-1 hover:bg-primary-foreground/20 rounded-full transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Messages area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/50">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                        <MessageCircle className="w-8 h-8 mb-2" />
                        <p className="text-xs">No messages yet. Say hi!</p>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.senderId === user?.id
                                ? 'bg-primary text-primary-foreground rounded-tr-none'
                                : 'bg-muted text-foreground rounded-tl-none border border-border/50'
                                }`}>
                                {msg.content}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Input area */}
            <form onSubmit={handleSend} className="p-3 bg-card border-t border-border/50 flex gap-2">
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-background border border-border px-4 py-2 rounded-full text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
                />
                <button
                    disabled={!input.trim() || isSending}
                    className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0"
                >
                    <Send className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
}

export function ChatButton({ bakeryUserId, bakeryName }: { bakeryUserId: number, bakeryName: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const { user } = useAuth();

    if (!user || user.id === bakeryUserId) return null;

    return (
        <>
            <div className="fixed bottom-6 right-6 z-50">
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.8, y: 20 }}
                            className="mb-4"
                        >
                            <ChatBox
                                otherUserId={bakeryUserId}
                                otherUsername={bakeryName}
                                onClose={() => setIsOpen(false)}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                {!isOpen && (
                    <button
                        onClick={() => setIsOpen(true)}
                        className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all group"
                    >
                        <MessageCircle className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background animate-pulse"></span>
                    </button>
                )}
            </div>
        </>
    );
}
