import { Badge, Dropdown, Table, Spinner } from "flowbite-react";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { Icon } from "@iconify/react";
import { FC, useEffect, useState } from "react";
import axios from "axios";

interface Lesson {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  isCompleted: boolean;
}

const AssignLessonList: FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLessons = async () => {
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

      const response = await axios.get(`${API_URL}/myLessons/${deletePlusOfPhoneNumber}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log("Fetched lessons:", response.data.lessons);
      const lessonsArray = response.data.lessons;

      if (!Array.isArray(lessonsArray)) {
        setError("Invalid data format received from API.");
        setLoading(false);
        return;
      }

      const fetchedLessons = lessonsArray.map((item: any) => {
        return {
          id: item.id,
          title: item.data?.title,
          description: item.data?.description,
          instructorId: item.data?.instructorId,
          isCompleted: item.data?.isCompleted || false
        };
      });

      setLessons(fetchedLessons);
    } catch (err) {
      console.error("Failed to fetch student's lessons:", err);
      setError("Failed to load lessons. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, []);

  const handleMarkDone = async (lessonId: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const phoneNumber = localStorage.getItem('phoneNumber');

      const API_URL = 'http://localhost:5000/student'; 
      await axios.post(`${API_URL}/markLessonDone`, {
        phone: phoneNumber,
        lessonId: lessonId
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setLessons(prevLessons => 
        prevLessons.map(lesson => 
          lesson.id === lessonId ? { ...lesson, isCompleted: true } : lesson
        )
      );

    } catch (err) {
      console.error("Failed to mark lesson as done:", err);
      setError("Failed to update lesson status. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Bỏ action "View Details"
  const tableActionData = [
    {
      icon: "solar:check-circle-line-duotone",
      listtitle: "Mark as Done",
      action: "markDone",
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
          <h5 className="card-title text-2xl font-bold">My Lessons</h5>
        </div>
        <div className="mt-3">
          <div className="overflow-x-auto">
            <Table hoverable>
              <Table.Head>
                <Table.HeadCell className="p-6">Title</Table.HeadCell>
                <Table.HeadCell>Description</Table.HeadCell>
                <Table.HeadCell>Status</Table.HeadCell>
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
                        <Badge
                          color={lesson.isCompleted ? "success" : "warning"}
                        >
                          {lesson.isCompleted ? "Completed" : "In Progress"}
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
                          {!lesson.isCompleted && tableActionData.map((item, actionIndex) => (
                            <Dropdown.Item
                              key={actionIndex}
                              className="flex gap-3"
                              onClick={() => handleMarkDone(lesson.id)}
                            >
                              <Icon icon={item.icon} height={18} />
                              <span>{item.listtitle}</span>
                            </Dropdown.Item>
                          ))}
                          {lesson.isCompleted && (
                            <div className="flex gap-3 items-center px-4 py-2 text-sm text-gray-500 cursor-not-allowed">
                                <Icon icon="solar:check-circle-line-duotone" height={18} />
                                <span>Completed</span>
                            </div>
                          )}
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
    </>
  );
};

export { AssignLessonList };