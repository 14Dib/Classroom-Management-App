import { Modal, Button, Label, TextInput, Textarea } from 'flowbite-react';
import { FC, useState, useEffect } from 'react';
import axios from 'axios';

interface Lesson {
  id: string;
  title: string;
  description: string;
  status: string;
}

interface EditLessonModalProps {
    show: boolean;
    onClose: () => void;
    onLessonUpdated: () => void;
    lesson: Lesson | null;
}

const EditLessonModal: FC<EditLessonModalProps> = ({ show, onClose, onLessonUpdated, lesson }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (lesson) {
            setTitle(lesson.title);
            setDescription(lesson.description);
        }
    }, [lesson]);

    const handleModalClose = () => {
        onClose();
        setError(null);
    };

    const handleUpdateLesson = async () => {
        if (!lesson) return;
        setError(null);
        
        if (!title || !description) {
            setError("Title and description are required.");
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const API_URL = 'http://localhost:5000/instructor'; 

            await axios.put(`${API_URL}/editLesson/${lesson.id}`, 
            { title, description },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            onLessonUpdated();
            handleModalClose();
        } catch (err) {
            console.error("Failed to update lesson:", err);
            if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError("Failed to update lesson. Please check your data and try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onClose={handleModalClose}>
            <Modal.Header>Edit Lesson</Modal.Header>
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
                <Button color='primary' onClick={handleUpdateLesson} disabled={loading}>
                    {loading ? "Updating..." : "Update"}
                </Button>
                <Button color="gray" onClick={handleModalClose} disabled={loading}>
                    Cancel
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default EditLessonModal;