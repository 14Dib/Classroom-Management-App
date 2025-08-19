import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Button, TextInput } from 'flowbite-react';
import { HiPaperAirplane } from 'react-icons/hi';
import { FaUserCircle } from 'react-icons/fa';

interface Message {
    message: string;
    sender: string;
    senderId: string;
    timestamp: any;
}

interface ChatProps {
    currentUserId: string;
    currentUserName: string;
    otherParticipantId: string;
    otherParticipantName: string;
}

const Chat: React.FC<ChatProps> = ({ 
    currentUserId, 
    currentUserName, 
    otherParticipantId, 
    otherParticipantName 
}) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const newSocket = io('http://localhost:5000');
        setSocket(newSocket);

        newSocket.on('connect', () => {
            console.log('Connected to chat server');
            newSocket.emit('joinChat', { myId: currentUserId, otherId: otherParticipantId });
        });

        newSocket.on('loadMessages', (history) => {
            setMessages(history);
            console.log('Loaded messages', history);
        });

        newSocket.on('receiveMessage', (message) => {
            setMessages(prevMessages => [...prevMessages, message]);
            console.log('Received new message:', message);
        });

        return () => {
            newSocket.disconnect();
        };
    }, [currentUserId, otherParticipantId]);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && socket) {
            const messageData = {
                message: input.trim(),
                sender: currentUserName,
                senderId: currentUserId,
                recipientId: otherParticipantId
            };
            socket.emit('sendMessage', messageData);
            setInput('');
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 rounded-lg shadow-md">
            <div className="p-4 bg-white rounded-t-lg border-b border-gray-200">
                <h5 className="text-lg font-bold">Chat with {otherParticipantName}</h5>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`flex items-start gap-2.5 ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}
                    >
                        {msg.senderId !== currentUserId && (
                            <div className="flex flex-col items-center">
                                <FaUserCircle className="text-gray-900 w-12 h-12 rounded-full" />
                                <span className="text-sm text-white">{msg.sender}</span>
                            </div>
                        )}
                        <div className={`flex flex-col max-w-[320px] leading-1.5 p-4 border-gray-200 rounded-xl ${msg.senderId === currentUserId ? 'bg-emerald-700 text-white rounded-br-none' : 'bg-violet-900 rounded-bl-none text-white'}`}>
                            <p className="text-sm font-semibold break-words">{msg.message}</p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-white rounded-b-lg">
                <div className="flex items-center gap-2">
                    <TextInput
                        id="messageInput"
                        type="text"
                        placeholder="Type a message..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="flex-1 font-semibold"
                    />
                    <Button type="submit" color="primary" className="p-0">
                        <HiPaperAirplane className="h-5 w-5 rotate-90" />
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default Chat;