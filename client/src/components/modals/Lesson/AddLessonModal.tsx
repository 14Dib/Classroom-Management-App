import { Modal, Button, Label, TextInput, Textarea } from 'flowbite-react';
import { FC, useState } from 'react';
import axios from 'axios';

interface AddLessonModalProps {
    show: boolean;
    onClose: () => void;
    onLessonAdded: () => void;
}

const AddLessonModal: FC<AddLessonModalProps> = ({ show, onClose, onLessonAdded }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleModalClose = () => {
      onClose();
      setTitle('');
      setDescription('');
      setError(null);
    };

    const handleAddLesson = async () => {
        setError(null);

        if (!title || !description) {
            setError("Title and description are required.");
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const API_URL = 'http://localhost:5000/instructor'; 

            await axios.post(`${API_URL}/createLesson`, 
            { title, description },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            onLessonAdded(); 
            handleModalClose();
        } catch (err) {
            console.error("Failed to add lesson:", err);
            if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError("Failed to add lesson. Please check your data and try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onClose={handleModalClose}>
            <Modal.Header>Add New Lesson</Modal.Header>
            <Modal.Body>
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="title" value="Title" />
                        <TextInput id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>
                    <div>
                        <Label htmlFor="description" value="Description" />
                        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required rows={4} />
                    </div>
                    {error && <div className="text-error text-sm mt-2">{error}</div>}
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button color='primary' onClick={handleAddLesson} disabled={loading}>
                    {loading ? "Adding..." : "Add"}
                </Button>
                <Button color="gray" onClick={handleModalClose} disabled={loading}>
                    Cancel
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default AddLessonModal;