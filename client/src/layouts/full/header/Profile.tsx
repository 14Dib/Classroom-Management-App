import { Button, Dropdown } from "flowbite-react";
import user1 from "/src/assets/images/profile/user-1.jpg";
import { useNavigate } from "react-router-dom"; 

const Profile = () => {
    const navigate = useNavigate(); 

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userType');
        localStorage.removeItem('phoneNumber');
        localStorage.removeItem('user'); 
        navigate('/auth/login');
    };

    return (
        <div className="relative group/menu">
            <Dropdown
                label=""
                className="rounded-sm w-44"
                dismissOnClick={false}
                renderTrigger={() => (
                    <span className="h-10 w-10 hover:text-primary hover:bg-lightprimary rounded-full flex justify-center items-center cursor-pointer group-hover/menu:bg-lightprimary group-hover/menu:text-primary">
                        <img
                            src={user1}
                            alt="logo"
                            height="35"
                            width="35"
                            className="rounded-full"
                        />
                    </span>
                )}
            >
                <div className="p-3 pt-0">
                    <Button
                        as="div" 
                        size={'sm'}
                        onClick={handleLogout} 
                        className="mt-2 border border-primary text-primary bg-transparent hover:bg-lightprimary outline-none focus:outline-none w-full"
                    >
                        Logout
                    </Button>
                </div>
            </Dropdown>
        </div>
    );
};

export default Profile;