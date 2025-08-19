import { Sidebar } from "flowbite-react";
import React, { FC, useEffect, useState } from "react";
import NavItems from "./NavItems";
import SimpleBar from "simplebar-react";
import 'simplebar-react/dist/simplebar.min.css';
import FullLogo from "../shared/logo/FullLogo";
import { useLocation } from "react-router-dom";

import InstructorSidebarContent from './InstructorSidebaritems';
import StudentSidebarContent from './StudentSidebaritems';

export interface ChildItem {
  id?: number | string;
  name?: string;
  icon?: any;
  children?: ChildItem[];
  item?: any;
  url?: any;
  color?: string;
}

export interface MenuItem {
  heading?: string;
  name?: string;
  icon?: any;
  id?: number;
  to?: string;
  items?: MenuItem[];
  children?: ChildItem[];
  url?: any;
}

const MobileSidebar: FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const location = useLocation();

  useEffect(() => {
    const userType = localStorage.getItem('userType');

    if (userType === 'instructor') {
      setMenuItems(InstructorSidebarContent);
    } else if (userType === 'student') {
      setMenuItems(StudentSidebarContent);
    }
  }, [location.pathname]); 
  
  return (
    <>
      <div>
        <Sidebar
          className="fixed menu-sidebar pt-0 bg-white dark:bg-darkgray transition-all"
          aria-label="Sidebar with multi-level dropdown example"
        >
          <div className="px-5 py-4 pb-7 flex items-center sidebarlogo">
            <FullLogo />
          </div>
          <SimpleBar className="h-[calc(100vh_-_242px)]">
            <Sidebar.Items className="px-5 mt-2">
              <Sidebar.ItemGroup className="sidebar-nav hide-menu">
                {menuItems &&
                  menuItems?.map((item, index) => (
                    <div className="caption" key={item.heading}>
                      <React.Fragment key={index}>
                        <h5 className="text-link dark:text-white/70 caption font-semibold leading-6 tracking-widest text-xs pb-2 uppercase">
                          {item.heading}
                        </h5>
                        {item.children?.map((child, childIndex) => (
                          <React.Fragment key={child.id || childIndex}>
                              <NavItems item={child} />
                          </React.Fragment>
                        ))}
                      </React.Fragment>
                    </div>
                  ))}
              </Sidebar.ItemGroup>
            </Sidebar.Items>
          </SimpleBar>
        </Sidebar>
      </div>
    </>
  );
};

export default MobileSidebar;