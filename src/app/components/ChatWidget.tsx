import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { MessageSquare, Send, X, Minimize2, Maximize2 } from 'lucide-react';

interface Message {
  id?: string;
  sender: string;
  content: string;
  timestamp?: string;
}

export function ChatWidget() {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const stompClient = useRef<Client | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthenticated && isOpen && !connected) {
      const wsUrl = import.meta.env.VITE_API_URL || `https://${window.location.hostname}:8443`;
      const socket = new SockJS(`${wsUrl}/ws-chat`);
      const client = new Client({
        webSocketFactory: () => socket,
        onConnect: () => {
          console.log("Connected to Chat!");
          setConnected(true);
          client.subscribe('/topic/public', (message) => {
            const receivedMessage = JSON.parse(message.body);
            setMessages((prev) => [...prev, receivedMessage]);
          });
        },
        onDisconnect: () => {
          console.log("Disconnected from Chat");
          setConnected(false);
        },
        onStompError: (frame) => {
          console.error("STOMP error", frame);
        },
        onWebSocketError: (event) => {
          console.error("WebSocket error", event);
        }
      });

      client.activate();
      stompClient.current = client;

      // Fetch history
      fetch(`${wsUrl}/api/chat/history`)
        .then(res => res.json())
        .then(data => setMessages(data))
        .catch(err => console.error("History error:", err));

      return () => {
        client.deactivate();
        setConnected(false);
      };
    }
  }, [isAuthenticated, isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && stompClient.current && connected) {
      const chatMessage = {
        sender: user?.username || 'Anonymous',
        content: input,
      };
      stompClient.current.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify(chatMessage),
      });
      setInput('');
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen ? (
        <div className={`bg-white rounded-2xl shadow-2xl border flex flex-col transition-all duration-300 ${isMinimized ? 'h-14 w-64' : 'h-[500px] w-80'}`}>
          {/* Header */}
          <div className="p-4 bg-black text-white rounded-t-2xl flex items-center justify-between cursor-pointer" onClick={() => setIsMinimized(!isMinimized)}>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#FF0808]" />
              <span className="font-bold">Live Chat</span>
              {connected && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
            </div>
            <div className="flex items-center gap-2">
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              <X className="w-4 h-4 hover:text-[#FF0808]" onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} />
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex flex-col ${msg.sender === user?.username ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-gray-500 mb-1">{msg.sender}</span>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      msg.sender === user?.username 
                        ? 'bg-black text-white rounded-tr-none' 
                        : 'bg-white border rounded-tl-none'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-4 border-t bg-white rounded-b-2xl flex gap-2">
                <Input 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  placeholder="Type a message..." 
                  className="flex-1"
                />
                <Button type="submit" size="icon" className="bg-black hover:bg-[#FF0808] shrink-0">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </>
          )}
        </div>
      ) : (
        <Button 
          onClick={() => setIsOpen(true)} 
          className="w-14 h-14 rounded-full bg-black hover:bg-[#FF0808] shadow-2xl flex items-center justify-center group transition-all"
        >
          <MessageSquare className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
        </Button>
      )}
    </div>
  );
}
