import { Label, TextInput, Button, Spinner } from "flowbite-react";
import { FC, useEffect, useState } from "react";
import axios from "axios";
import { HiOutlinePencilAlt } from "react-icons/hi";

interface Student {
  id: string; 
  name: string;
  email: string;
  phoneNumber: string;
}
import EditProfileModal from "../modals/Profile/EditProfileModal";

const StudentProfile: FC = () => {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchStudentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const phoneNumber = localStorage.getItem('phoneNumber');
      if (!token || !phoneNumber) {
        setError("Authentication data not found. Please log in again.");
        setLoading(false);
        return;
      }

      const API_URL = 'http://localhost:5000/student';
      const deletePlusOfPhoneNumber = phoneNumber.replace('+', '');

      const response = await axios.get(`${API_URL}/getUserByPhoneNumber/${deletePlusOfPhoneNumber}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log("Response data:", response.data.user);

      // ✅ Cập nhật ở đây: Lấy dữ liệu từ response.data.user
      // Gán id bằng phoneNumber vì API không có trường id.
      const userData = response.data.user;
      if (userData) {
          setStudent({
              id: userData.phoneNumber, // Hoặc một id duy nhất nào đó nếu có
              name: userData.name,
              email: userData.email,
              phoneNumber: userData.phoneNumber
          });
      } else {
          setError("User data not found in response.");
      }

    } catch (err) {
      console.error("Failed to fetch student profile:", err);
      setError("Failed to load profile. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, []);

  const handleEditClick = () => {
    setIsEditModalOpen(true);
  };

  const handleProfileUpdated = () => {
      fetchStudentData();
  };

  if (loading) {
    return <div className="text-center mt-8"><Spinner /></div>;
  }

  if (error) {
    return <div className="text-center text-red-500 mt-8">{error}</div>;
  }
  
  if (!student) {
    return <div className="text-center text-gray-500 mt-8">No profile data found.</div>;
  }

  return (
    <>
      <div className="rounded-xl dark:shadow-dark-md shadow-md bg-white dark:bg-darkgray p-6 relative w-full break-words">
        <div className="flex justify-between items-center mb-4">
          <h5 className="card-title text-2xl font-bold">My Profile</h5>
          <Button onClick={handleEditClick} color="primary">
            <HiOutlinePencilAlt className="mr-2" />
            Edit Profile
          </Button>
        </div>
        <div className="mt-6">
          <div className="grid grid-cols-12 gap-3">
            <div className="lg:col-span-6 col-span-12">
              <div className="flex flex-col gap-4">
                <div>
                  <div className="mb-2 block">
                    <Label htmlFor="name" value="Your Name" />
                  </div>
                  <TextInput
                    id="name"
                    type="text"
                    value={student.name || ''}
                    disabled
                    className="form-control form-rounded-xl"
                  />
                </div>
                <div>
                  <div className="mb-2 block">
                    <Label htmlFor="email" value="Your Email" />
                  </div>
                  <TextInput
                    id="email"
                    type="email"
                    value={student.email || ''}
                    disabled
                    className="form-control form-rounded-xl"
                  />
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 col-span-12">
              <div className="flex flex-col gap-4">
                <div>
                  <div className="mb-2 block">
                    <Label htmlFor="phoneNumber" value="Phone Number" />
                  </div>
                  <TextInput
                    id="phoneNumber"
                    type="tel"
                    value={student.phoneNumber || ''}
                    disabled
                    className="form-control form-rounded-xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <EditProfileModal
          show={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onProfileUpdated={handleProfileUpdated}
          studentData={student}
      />
    </>
  );
};

export default StudentProfile;