import { Modal, Button, Label, TextInput } from 'flowbite-react';
import { FC, useState } from 'react';
import axios from 'axios';

interface AddStudentModalProps {
    show: boolean;
    onClose: () => void;
    onStudentAdded: () => void; 
}

const AddStudentModal: FC<AddStudentModalProps> = ({ show, onClose, onStudentAdded }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAddStudent = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const API_URL = 'http://localhost:5000/instructor'; 

            await axios.post(`${API_URL}/addStudent`, 
            { name, email, phoneNumber },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            onStudentAdded(); 
            handleCloseModal(); 
        } catch (err) {
            
            if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.message) {
                setError(`Failed to add student: ${err.response.data.message}`);
            } else {
                setError("Failed to add student. Please try again later.");
            }
            
        } finally {
            setLoading(false);
        }
    };

     const handleCloseModal = () => {
        setError(null); 
        setName('');
        setEmail('');
        setPhoneNumber('');
        onClose();
    };

    return (
        <Modal show={show} onClose={handleCloseModal}>
            <Modal.Header>Add New Student</Modal.Header>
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
                        <Label htmlFor="phoneNumber" value="Phone Number" />
                        <TextInput id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
                    </div>
                    {error && <div className="text-error text-sm mt-2">{error}</div>}
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button color="primary" onClick={handleAddStudent} disabled={loading}>
                    {loading ? "Adding..." : "Add"}
                </Button>
                <Button color="gray" onClick={handleCloseModal} disabled={loading}>
                    Cancel
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default AddStudentModal;