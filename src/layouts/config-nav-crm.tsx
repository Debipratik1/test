import { UserRole } from 'src/constants/UserRole';
import { useUser } from 'src/contexts/user-context';

import { Iconify } from 'src/components/iconify';


// ---------------------- Admin Menu ----------------------


// ---------------------- Role Based Return ----------------------
export function useCrmNavData() {
  const { user } = useUser();

  if (!user) return [];

  // const isAdmin = user.role === UserRole.SK_ADMIN || user.role === UserRole.SK_EMPLOYEE;
  // const isSuperAdmin = user.role === UserRole.SK_ADMIN;
  const isVendor = user.role === UserRole.VENDOR_ADMIN;

  // ---------------------- Vendor Menu ----------------------
const vendorNavData = [
  {
    subheader: '',
    items: [
      {
        title: 'Home',
        path: '/dashboard',
        icon: <Iconify width={18} icon="mdi:home-outline" />,
      },
      {
        title: 'Admins',
        path: '/admin',
        icon: <Iconify width={18} icon="solar:user-id-outline" />,
      },
      {
        title: 'CRM users',
        path: '/crm-users',
        icon: <Iconify width={18} icon="mdi:account-group-outline" />,
      },
    ],
  },
  {
    subheader: 'Venue & Booking',
    items: [
      {
        title: 'My Venues',
        path: '/venue',
        icon: <Iconify width={18} icon="mdi:office-building-outline" />,
      },
      {
        title: 'My Services',
        path: '/add-ons',
        icon: <Iconify width={18} icon="mdi:plus-box-outline" />,
      },
      {
        title: 'Venue Slots',
        path: '/booking',
        icon: <Iconify width={18} icon="mdi:calendar-clock" />,
      },
      {
        title: 'Bookings',
        path: '/booking',
        icon: <Iconify width={18} icon="mdi:clipboard-list-outline" />,
      },
    ],
  },
  {
    subheader: 'Leads & Quotations',
    items: [
      {
        title: 'Quotations',
        path: '/support-ticket',
        icon: <Iconify width={18} icon="mdi:file-document-outline" />,
      },
      {
        title: 'Leads',
        path: '/support-ticket',
        icon: <Iconify width={18} icon="mdi:account-arrow-right-outline" />,
      },
      {
        title: 'Clients Management',
        path: '/support-ticket',
        icon: <Iconify width={18} icon="mdi:account-cog-outline" />,
      },
    ],
  },
  {
    subheader: 'Reports & Exports',
    items: [
      {
        title: 'Reports',
        path: '/support-ticket',
        icon: <Iconify width={18} icon="mdi:chart-bar" />,
      },
    ],
  },
  {
    subheader: 'Settings & Configurations',
    items: [
      {
        title: 'Settings',
        path: '/support-ticket',
        icon: <Iconify width={18} icon="mdi:cog-outline" />,
      },
    ],
  },
  {
    subheader: 'Support',
    items: [
      {
        title: 'Enquiries',
        path: '/support-ticket',
        icon: <Iconify width={18} icon="material-symbols:mail" />,
      },
      {
        title: 'Manage',
        path: '/query-form',
        icon: <Iconify width={18} icon="mdi:tools" />,
      },
      {
        title: 'Help',
        path: '/support-ticket',
        icon: <Iconify width={18} icon="mdi:lifebuoy" />,
      },
      {
        title: 'Report Issue',
        path: '/report',
        icon: <Iconify width={18} icon="mdi:alert-circle-outline" />,
      },
    ],
  },
];


  if (isVendor) return vendorNavData;

  return [];
}

