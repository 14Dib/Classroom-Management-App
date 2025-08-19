import { Badge, Dropdown } from "flowbite-react";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { Icon } from "@iconify/react";
import { Table, Button } from "flowbite-react";
import { FC, useEffect, useState } from "react";
import axios from "axios";
import AddStudentModal from "../modals/Student/AddStudentModal";
import EditStudentModal from "../modals/Student/EditStudentModal";
import DeleteConfirmationModal from "../modals/DeleteConfirmationModal";
import { HiPlus } from "react-icons/hi";

interface Student {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  status: string;
}

const StudentList: FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentToDeleteId, setStudentToDeleteId] = useState<string | null>(null);

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedStudent(null);
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError("Access token not found. Please log in again.");
        setLoading(false);
        return;
      }

      const API_URL = 'http://localhost:5000/instructor'; 
      const response = await axios.get(`${API_URL}/students`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      setStudents(response.data.students); 

    } catch (err) {
      console.error("Failed to fetch students:", err);
      setError("Failed to load students. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleStudentAddedOrUpdated = () => {
    fetchStudents();
  };
  
  const handleEditClick = (student: Student) => {
    setSelectedStudent(student);
    setIsEditModalOpen(true);
  };
  
  const handleRemoveClick = (studentId: string) => {
    console.log("Removing student with ID:", studentId);
    setStudentToDeleteId(studentId);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirmed = async () => {
      if (!studentToDeleteId) return;
      try {
          const token = localStorage.getItem('token');
          const API_URL = 'http://localhost:5000/instructor';
          const deletePlusOfPhoneNumber = studentToDeleteId.replace('+', '');
          await axios.delete(`${API_URL}/deleteStudent/${deletePlusOfPhoneNumber}`, {
              headers: {
                  Authorization: `Bearer ${token}`
              }
          });
          setStudents(students.filter(student => student.id !== studentToDeleteId));
          setIsDeleteModalOpen(false);
          setStudentToDeleteId(null);
      } catch (err) {
          console.error("Failed to delete student:", err);
          alert("Failed to delete student.");

      }
  };

  const tableActionData = [
    {
      icon: "solar:pen-new-square-broken",
      listtitle: "Edit",
    },
    {
      icon: "solar:trash-bin-minimalistic-outline",
      listtitle: "Remove",
    },
  ];

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  if (error) {
    return <div className="text-center text-error">{error}</div>;
  }

  return (
    <>
      <div className="rounded-xl dark:shadow-dark-md shadow-md bg-white dark:bg-darkgray p-6 relative w-full break-words">
        <div className="flex justify-between items-center mb-4">
            <h5 className="card-title text-2xl font-bold">Student List</h5>
            <Button onClick={() => setIsAddModalOpen(true)} color="primary">
                <HiPlus className="mr-2" />
                Add Student
            </Button>
        </div>
        <div className="mt-3">
          <div className="overflow-x-auto">
            <Table hoverable>
              <Table.Head>
                <Table.HeadCell className="p-6">Student</Table.HeadCell>
                <Table.HeadCell>Email</Table.HeadCell>
                <Table.HeadCell>Phone Number</Table.HeadCell> 
                <Table.HeadCell>Status</Table.HeadCell>
                <Table.HeadCell></Table.HeadCell>
              </Table.Head>
              <Table.Body className="divide-y divide-border dark:divide-darkborder">
                {students.length > 0 ? (
                  students.map((student) => (
                    <Table.Row key={student.id}>
                      <Table.Cell className="whitespace-nowrap ps-6">
                        <div className="flex gap-3 items-center">
                          <div className="truncat line-clamp-2 sm:text-wrap max-w-56">
                            <h6 className="text-sm">{student.name}</h6>
                          </div>
                        </div>
                      </Table.Cell>
                      <Table.Cell>{student.email}</Table.Cell>
                      <Table.Cell>{student.phoneNumber}</Table.Cell>
                      <Table.Cell>
                        <Badge
                          color={student.status === "active" ? "success" : "secondary"}
                        >
                          {student.status}
                        </Badge>
                      </Table.Cell>
                      <Table.Cell>
                        <Dropdown
                          label=""
                          dismissOnClick={false}
                          renderTrigger={() => (
                            <span className="h-9 w-9 flex justify-center items-center rounded-full hover:bg-lightprimary hover:text-primary cursor-pointer">
                              <HiOutlineDotsVertical size={22} />
                            </span>
                          )}
                        >
                          {tableActionData.map((item, actionIndex) => (
                            <Dropdown.Item 
                                key={actionIndex} 
                                className="flex gap-3"
                                onClick={() => {
                                    if (item.listtitle === 'Edit') {
                                        handleEditClick(student);
                                    } else if (item.listtitle === 'Remove') {
                                        handleRemoveClick(student.phoneNumber);
                                    }
                                }}
                            >
                              <Icon icon={item.icon} height={18} />
                              <span>{item.listtitle}</span>
                            </Dropdown.Item>
                          ))}
                        </Dropdown>
                      </Table.Cell>
                    </Table.Row>
                  ))
                ) : (
                  <Table.Row>
                    <Table.Cell colSpan={5} className="text-center">No students found.</Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table>
          </div>
        </div>
      </div>
      <AddStudentModal 
        show={isAddModalOpen}
        onClose={ handleCloseAddModal}
        onStudentAdded={handleStudentAddedOrUpdated}
      />
      <EditStudentModal 
        show={isEditModalOpen}
        onClose={handleCloseEditModal}
        onStudentUpdated={handleStudentAddedOrUpdated}
        student={selectedStudent}
      />
      <DeleteConfirmationModal
        show={isDeleteModalOpen}
        onClose={() => {
            setIsDeleteModalOpen(false);
            setStudentToDeleteId(null);
        }}
        onConfirm={handleDeleteConfirmed}
      />
    </>
  );
};

export { StudentList };