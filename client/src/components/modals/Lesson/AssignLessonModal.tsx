import { Modal, Button, Spinner, TextInput } from 'flowbite-react';
import { FC, useState, useEffect } from 'react';
import axios from 'axios';

export interface Lesson {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  status: string; 
}

interface Student {
    id: string;
    name: string;
    lessons: string[];
    phoneNumber: string;
}

interface AssignLessonModalProps {
    show: boolean;
    onClose: () => void;
    lesson: Lesson | null;
    onLessonAssigned: () => void;
}

const AssignLessonModal: FC<AssignLessonModalProps> = ({ show, onClose, lesson, onLessonAssigned }) => {
    const [assignedStudents, setAssignedStudents] = useState<Student[]>([]);
    const [unassignedStudents, setUnassignedStudents] = useState<Student[]>([]);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [loadingAssign, setLoadingAssign] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [phoneNumber, setPhoneNumber] = useState('');

    useEffect(() => {
        if (show && lesson) {
            fetchStudents();
        }
    }, [show, lesson]);

    const fetchStudents = async () => {
        setLoadingStudents(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const API_URL = 'http://localhost:5000/instructor';
            
            const response = await axios.get(`${API_URL}/getStudentsByLessonId/${lesson?.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log(response.data.assignedStudents);
            setAssignedStudents(response.data.assignedStudents);
            setUnassignedStudents(response.data.unassignedStudents);
        } catch (err) {
            console.error("Failed to fetch students:", err);
            setError("Failed to load students. Please try again later.");
        } finally {
            setLoadingStudents(false);
        }
    };
    

    const handleAssignByPhoneNumber = async () => {
        if (!phoneNumber || !lesson) return;
        setLoadingAssign(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const API_URL = 'http://localhost:5000/instructor';
            
            await axios.post(`${API_URL}/assignLesson`, {
                lessonId: lesson.id,
                phoneNumber: phoneNumber
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            await fetchStudents(); 
            setPhoneNumber('');
            onLessonAssigned();
        } catch (err) {
            console.error("Failed to assign lesson:", err);
            if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError("Failed to assign lesson. Please try again later.");
            }
        } finally {
            setLoadingAssign(false);
        }
    };
    
    const handleClose = () => {
        onClose();
        setAssignedStudents([]);
        setUnassignedStudents([]);
        setError(null);
        setPhoneNumber('');
    };

    return (
        <Modal show={show} onClose={handleClose}>
            <Modal.Header>Assign Lesson: {lesson?.title}</Modal.Header>
            <Modal.Body>
                {loadingStudents ? (
                    <div className="text-center"><Spinner /></div>
                ) : error ? (
                    <div className="text-error text-sm text-center">{error}</div>
                ) : (
                    <div className="space-y-4">
                        
                        <div>
                            <h4 className="font-semibold text-lg mb-2">Assigned Students ({assignedStudents.length})</h4>
                            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto border p-2 rounded-md">
                                {assignedStudents.length > 0 ? (
                                    assignedStudents.map(student => (
                                        <div key={student.id} className="flex flex-col gap-1 p-2 bg-gray-100 rounded-md">
                                            <p className="font-medium">{student.name}</p>
                                            <p className="text-sm text-gray-500">{student.phoneNumber}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500">No students are currently assigned to this lesson.</p>
                                )}
                            </div>
                        </div>
                        
                        
                        <div>
                            <h4 className="font-semibold text-lg mb-2 mt-4">Unassigned Students ({unassignedStudents.length})</h4>
                            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto border p-2 rounded-md">
                                {unassignedStudents.length > 0 ? (
                                    unassignedStudents.map(student => (
                                        <div key={student.id} className="flex flex-col gap-1 p-2 bg-gray-100 rounded-md">
                                            <p className="font-medium">{student.name}</p>
                                            <p className="text-sm text-gray-500">{student.phoneNumber}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-500">All students are assigned or no unassigned students found.</p>
                                )}
                            </div>
                        </div>

                        
                        <div>
                            <h4 className="font-semibold text-lg mb-2 mt-4">Assign New Student</h4>
                            <div className="flex gap-2">
                                <TextInput
                                    id="phoneNumber"
                                    type="text"
                                    placeholder="Enter student's phone number"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    className="flex-1"
                                    disabled={loadingAssign}
                                />
                                <Button color='primary'
                                    onClick={handleAssignByPhoneNumber}
                                    disabled={loadingAssign || !phoneNumber}
                                >
                                    {loadingAssign ? <Spinner size="sm" /> : "Assign"}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal.Body>
            <Modal.Footer>
                <Button color="gray" onClick={handleClose}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default AssignLessonModal;