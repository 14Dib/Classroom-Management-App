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

const StudentSidebarContent: MenuItem[] = [
  {
    heading: "STUDENT MENU",
    children: [
      {
        name: "My lessons",
        icon: "solar:airbuds-case-charge-outline",
        id: uniqueId(),
        url: "/student/mylesson",
      },
      {
        name: "Profile",
        icon: "solar:bedside-table-3-linear",
        id: uniqueId(),
        url: "/student/profile",
      },
      {
        name: "Chat",
        icon: "solar:password-minimalistic-outline",
        id: uniqueId(),
        url: "/student/chat",
      },
    ],
  }
];

export default StudentSidebarContent;