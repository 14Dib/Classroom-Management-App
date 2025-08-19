import { Modal, Button, Label, TextInput, Spinner } from 'flowbite-react';
import { FC, useState, useEffect } from 'react';
import axios from 'axios';

interface Student {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
}

interface EditProfileModalProps {
  show: boolean;
  onClose: () => void;
  onProfileUpdated: () => void; 
  studentData: Student | null; 
}

const EditProfileModal: FC<EditProfileModalProps> = ({ show, onClose, onProfileUpdated, studentData }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (studentData) {
      setName(studentData.name);
      setEmail(studentData.email);
    }
  }, [studentData]);

  const handleUpdateProfile = async () => {
    if (!studentData) return;
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const API_URL = 'http://localhost:5000/student';

      await axios.put(`${API_URL}/editProfile`,
        { 
          name, 
          email, 
          phoneNumber: studentData.phoneNumber 
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

      onProfileUpdated();
      handleCloseModal();
    } catch (err) {
      console.error("Failed to update profile:", err);
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to update profile. Please check your data and try again.");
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
      <Modal.Header>Edit My Profile</Modal.Header>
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
            <TextInput id="phoneNumber" type="tel" value={studentData?.phoneNumber} disabled />
          </div>
          {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button color="primary" onClick={handleUpdateProfile} disabled={loading}>
          {loading ? <Spinner size="sm" /> : "Update"}
        </Button>
        <Button color="gray" onClick={handleCloseModal} disabled={loading}>
          Cancel
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default EditProfileModal;