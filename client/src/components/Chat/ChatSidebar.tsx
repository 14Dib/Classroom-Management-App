import React, { useState, useEffect } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import axios from 'axios';

interface User {
    id: string;
    name: string;
}

interface ChatSidebarProps {
    onUserSelect: (user: User) => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ onUserSelect }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [title, setTitle] = useState('');
    useEffect(() => {
        const fetchUsers = async () => {
            const userType = localStorage.getItem('userType');
            const token = localStorage.getItem('token');
            if (!userType || !token) {
                setIsLoading(false);
                return;
            }

            try {
                let API_URL = '';
                if (userType === 'instructor') {
                    API_URL = 'http://localhost:5000/instructor/students';
                    const response = await axios.get(`${API_URL}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    setUsers(response.data.students);
                    setTitle('List of Students');
                } else if (userType === 'student') {
                    API_URL = 'http://localhost:5000/student/instructors';
                    const response = await axios.get(`${API_URL}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    setUsers(response.data.instructors);
                    setTitle('List of Instructors');
                }

            } catch (error) {
                console.error('Error fetching chat users:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUsers();
    }, []);

    if (isLoading) {
        return <div>Loading user list...</div>;
    }

    if (users.length === 0) {
        return <div>Getting no user.</div>;
    }

    return (
        <div className="h-full flex flex-col">
            <h5 className="text-lg font-bold p-4">{title}</h5>
            <div className="overflow-y-auto flex-grow">
                {users.map((user) => (
                    <div
                        key={user.id}
                        onClick={() => onUserSelect(user)}
                        className="flex items-center gap-4 p-4 my-2 rounded-lg cursor-pointer hover:bg-gray-100"
                    >
                        <FaUserCircle className="w-10 h-10 text-gray-400" />
                        <span className="font-bold text-base">{user.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChatSidebar;