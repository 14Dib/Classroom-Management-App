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

import { uniqueId } from "lodash";

const InstructorSidebarContent: MenuItem[] = [
  {
    heading: "INSTRUCTOR MENU",
    children: [
      {
        name: "Manage Students",
        icon: "solar:airbuds-case-charge-outline",
        id: uniqueId(),
        url: "/instructor/managestudent",
      },
      {
        name: "Manage Lessons",
        icon: "solar:text-circle-outline",
        id: uniqueId(),
        url: "/instructor/managelesson",
      },
      {
        name: "Chat",
        icon: "solar:password-minimalistic-outline",
        id: uniqueId(),
        url: "/instructor/chat",
      },
    ],
  }
];

export default InstructorSidebarContent;