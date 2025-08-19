import { useState, useEffect } from "react";
import { Button, Navbar, Spinner } from "flowbite-react";
import { Icon } from "@iconify/react";
import Profile from "./Profile";
import { Drawer } from "flowbite-react";
import MobileSidebar from "../sidebar/MobileSidebar";

import axios from "axios"; 

const Header = () => {
    const [isSticky, setIsSticky] = useState(false);
    const [userName, setUserName] = useState("User"); 
    const [loadingUser, setLoadingUser] = useState(true); 

    useEffect(() => {
        const handleScroll = () => {
            setIsSticky(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const fetchUserData = async () => {
            const phoneNumber = localStorage.getItem('phoneNumber');
            const userType = localStorage.getItem('userType');
            const token = localStorage.getItem('token');
            if (!phoneNumber || !token) {
                setLoadingUser(false);
                return;
            }

            try {
                let API_URL = '';
                if(userType === 'instructor') {
                  API_URL = 'http://localhost:5000/instructor';
                }
                if(userType === 'student') {
                  API_URL = 'http://localhost:5000/student';
                }
                const deletePlusOfPhoneNumber = phoneNumber.replace('+', '');
                const response = await axios.get(`${API_URL}/getUserByPhoneNumber/${deletePlusOfPhoneNumber}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                if (response.data && response.data.name) {
                    setUserName(response.data.name);
                }
            } catch (error) {
                console.error("Failed to fetch user data:", error);
            } finally {
                setLoadingUser(false);
            }
        };

        fetchUserData();
    }, []);

    const [isOpen, setIsOpen] = useState(false);
    const handleClose = () => setIsOpen(false);

    return (
        <>
            <header
                className={`sticky top-0 z-[5] ${isSticky
                    ? "bg-white dark:bg-dark fixed w-full"
                    : "bg-white"
                }`}
            >
                <Navbar
                    fluid
                    className={`rounded-none bg-transparent dark:bg-transparent py-4 sm:px-30 px-4`}
                >
                    <div className="flex gap-3 items-center justify-between w-full ">
                        <div className="flex gap-2 items-center">
                            <span
                                onClick={() => setIsOpen(true)}
                                className="h-10 w-10 flex text-black dark:text-white text-opacity-65 xl:hidden hover:text-primary hover:bg-lightprimary rounded-full justify-center items-center cursor-pointer"
                            >
                                <Icon icon="solar:hamburger-menu-line-duotone" height={21} />
                            </span>
                        </div>
                        <div className="flex gap-4 items-center">
                            <Button size={'sm'} color={"primary"} className="rounded-md py-1 px-3">
                                {loadingUser ? <Spinner size="sm" /> : `Hi, ${userName}`}
                            </Button>
                            <Profile />
                        </div>
                    </div>
                </Navbar>
            </header>
            <Drawer open={isOpen} onClose={handleClose} className="w-130">
                <Drawer.Items>
                    <MobileSidebar />
                </Drawer.Items>
            </Drawer>
        </>
    );
};

export default Header;