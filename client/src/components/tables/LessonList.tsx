import { Dropdown, Spinner } from "flowbite-react";
import { HiOutlineDotsVertical, HiPlus } from "react-icons/hi";
import { Icon } from "@iconify/react";
import { Table, Button } from "flowbite-react";
import { FC, useEffect, useState } from "react";
import axios from "axios";
import AddLessonModal from "../modals/Lesson/AddLessonModal";
import EditLessonModal from "../modals/Lesson/EditLessonModal";
import AssignLessonModal from "../modals/Lesson/AssignLessonModal";
import DeleteConfirmationModal from "../modals/DeleteConfirmationModal";

export interface Lesson {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  status: string; 
}

const LessonList: FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonToDeleteId, setLessonToDeleteId] = useState<string | null>(null);

  const fetchLessons = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError("Access token not found. Please log in again.");
        setLoading(false);
        return;
      }

      const API_URL = 'http://localhost:5000/instructor'; 
      const response = await axios.get(`${API_URL}/lessons`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const fetchedLessons = response.data.lessons.map((item: { id: string; data: Omit<Lesson, 'id'> }) => {
        return {
          id: item.id,
          ...item.data
        };
      });
      
      setLessons(fetchedLessons);
   

    } catch (err) {
      console.error("Failed to fetch lessons:", err);
      setError("Failed to load lessons. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, []);

  const handleLessonAddedOrUpdated = () => {
    fetchLessons();
  };
  
  const handleEditClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setIsEditModalOpen(true);
  };
  
  const handleRemoveClick = (lessonId: string) => {
    setLessonToDeleteId(lessonId);
    setIsDeleteModalOpen(true);
  };

  
  const handleAssignClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setIsAssignModalOpen(true); 
  };

  const handleDeleteConfirmed = async () => {
      if (!lessonToDeleteId) return;
      try {
          const token = localStorage.getItem('token');
          const API_URL = 'http://localhost:5000/instructor';
          await axios.delete(`${API_URL}/deleteLesson/${lessonToDeleteId}`, {
              headers: {
                  Authorization: `Bearer ${token}`
              }
          });
          setLessons(lessons.filter(lesson => lesson.id !== lessonToDeleteId));
          setIsDeleteModalOpen(false);
          setLessonToDeleteId(null);
      } catch (err) {
          console.error("Failed to delete lesson:", err);
          if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.message) {
              alert(`Failed to delete lesson: ${err.response.data.message}`);
          } else {
              alert("Failed to delete lesson. Please try again later.");
          }
      }
  };

  const tableActionData = [
    {
      icon: "solar:add-circle-outline",
      listtitle: "Assign",
    },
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
    return <div className="text-center mt-8"><Spinner /></div>;
  }

  if (error) {
    return <div className="text-center text-error mt-8">{error}</div>;
  }

  return (
    <>
      <div className="rounded-xl dark:shadow-dark-md shadow-md bg-white dark:bg-darkgray p-6 relative w-full break-words">
        <div className="flex justify-between items-center mb-4">
            <h5 className="card-title text-2xl font-bold">Lesson List</h5>
            <Button onClick={() => setIsAddModalOpen(true)} color="primary">
                <HiPlus className="mr-2" />
                Add Lesson
            </Button>
        </div>
        <div className="mt-3">
          <div className="overflow-x-auto">
            <Table hoverable>
              <Table.Head>
                <Table.HeadCell className="p-6">Title</Table.HeadCell>
                <Table.HeadCell>Description</Table.HeadCell>
                <Table.HeadCell></Table.HeadCell>
              </Table.Head>
              <Table.Body className="divide-y divide-border dark:divide-darkborder">
                {lessons.length > 0 ? (
                  lessons.map((lesson) => (
                    <Table.Row key={lesson.id}>
                      <Table.Cell className="whitespace-nowrap ps-6">
                        <div className="truncat line-clamp-2 sm:text-wrap max-w-56">
                          <h6 className="text-sm">{lesson.title}</h6>
                        </div>
                      </Table.Cell>
                      <Table.Cell>{lesson.description}</Table.Cell>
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
                                        handleEditClick(lesson);
                                    } else if (item.listtitle === 'Remove') {
                                        handleRemoveClick(lesson.id);
                                    } else if (item.listtitle === 'Assign') { 
                                        handleAssignClick(lesson);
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
                    <Table.Cell colSpan={4} className="text-center">No lessons found.</Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table>
          </div>
        </div>
      </div>
      <AddLessonModal 
        show={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onLessonAdded={handleLessonAddedOrUpdated}
      />
      <EditLessonModal 
        show={isEditModalOpen}
        onClose={() => {
            setIsEditModalOpen(false);
            setSelectedLesson(null);
        }}
        onLessonUpdated={handleLessonAddedOrUpdated}
        lesson={selectedLesson}
      />
      <AssignLessonModal 
        show={isAssignModalOpen}
        onClose={() => {
            setIsAssignModalOpen(false);
            setSelectedLesson(null);
        }}
        lesson={selectedLesson}
        onLessonAssigned={handleLessonAddedOrUpdated} 
      />
      <DeleteConfirmationModal
        show={isDeleteModalOpen}
        onClose={() => {
            setIsDeleteModalOpen(false);
            setLessonToDeleteId(null);
        }}
        onConfirm={handleDeleteConfirmed}
      />
    </>
  );
};

export { LessonList } ;