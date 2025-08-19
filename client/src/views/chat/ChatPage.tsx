import Chat from '../../components/Chat/Chat';
import ChatSidebar from '../../components/Chat/ChatSidebar';
import { useState, useEffect } from "react";
import axios from "axios"; 
import { Card } from 'flowbite-react';

interface OtherParticipant {
    id: string;
    name: string;
}

const ChatPage = () => {
    const [currentUserId, setCurrentUserId] = useState<string>('');
    const [currentUserName, setCurrentUserName] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [otherParticipant, setOtherParticipant] = useState<OtherParticipant | null>(null);

    useEffect(() => {
        const fetchUserData = async () => {
            const phoneNumber = localStorage.getItem('phoneNumber');
            const userType = localStorage.getItem('userType');
            const token = localStorage.getItem('token');
            
            if (!phoneNumber || !token) {
                setIsLoading(false);
                return;
            }

            try {
                let API_URL = '';
                if (userType === 'instructor') {
                    API_URL = 'http://localhost:5000/instructor';
                }
                if (userType === 'student') {
                    API_URL = 'http://localhost:5000/student';
                }

                const deletePlusOfPhoneNumber = phoneNumber.replace('+', '');
                const response = await axios.get(`${API_URL}/getUserByPhoneNumber/${deletePlusOfPhoneNumber}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                if (response.data && response.data.name) {
                    setCurrentUserName(response.data.name);
                    setCurrentUserId(phoneNumber);
                }
            } catch (error) {
                console.error("Failed to fetch user data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUserData();
    }, []);

    const handleUserSelect = (user: OtherParticipant) => {
        setOtherParticipant(user);
    };

    if (isLoading) {
        return <div>Loading user Data...</div>;
    }

    if (!currentUserId) {
        return <div>Cannot not load user Data</div>;
    }

    return (
        <div className="grid grid-cols-12 gap-4 h-screen p-4">
            <div className="col-span-4">
                <Card className="h-full">
                    <ChatSidebar onUserSelect={handleUserSelect} />
                </Card>
            </div>
            <div className="col-span-8">
                <Card className="h-full">
                    {otherParticipant ? (
                        <Chat 
                            currentUserId={currentUserId}
                            currentUserName={currentUserName}
                            otherParticipantId={otherParticipant.id}
                            otherParticipantName={otherParticipant.name}
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500">
                            Choose a user to start chatting
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default ChatPage;