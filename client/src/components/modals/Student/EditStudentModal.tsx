import { Modal, Button, Label, TextInput } from 'flowbite-react';
import { FC, useState, useEffect } from 'react';
import axios from 'axios';

interface Student {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  status: string;
}

interface EditStudentModalProps {
    show: boolean;
    onClose: () => void;
    onStudentUpdated: () => void; 
    student: Student | null; 
}

const EditStudentModal: FC<EditStudentModalProps> = ({ show, onClose, onStudentUpdated, student }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (student) {
            setName(student.name);
            setEmail(student.email);
            setPhoneNumber(student.phoneNumber);
        }
    }, [student]);

    const handleUpdateStudent = async () => {
        if (!student) return;
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const API_URL = 'http://localhost:5000/instructor'; 

            const deletePlusOfPhoneNumber = student.phoneNumber.replace('+', '');
            await axios.put(`${API_URL}/editStudent/${deletePlusOfPhoneNumber}`, 
            { name, email },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            onStudentUpdated(); 
            handleCloseModal(); 
        } catch (err) {
            console.error("Failed to update student:", err);

            if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError("Failed to update student. Please check your data and try again.");
            }
        } finally {
            setLoading(false);
        }
    };

     const handleCloseModal = () => {
        setError(null); 
        onClose();
    };

    return (
        <Modal show={show} onClose={handleCloseModal}>
            <Modal.Header>Edit Student</Modal.Header>
            <Modal.Body>
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="name" value="Name" />
                        <TextInput id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="email" value="Email" />
                        <TextInput id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="phoneNumber" value="Phone Number - Cannot Be Edited" />
                        <TextInput id="phoneNumber" type="tel" value={phoneNumber} disabled />
                    </div>
                    {error && <div className="text-error text-sm mt-2">{error}</div>}
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button color="primary" onClick={handleUpdateStudent} disabled={loading}>
                    {loading ? "Updating..." : "Update"}
                </Button>
                <Button color="gray" onClick={handleCloseModal} disabled={loading}>
                    Cancel
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default EditStudentModal;