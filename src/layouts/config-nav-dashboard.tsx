import { UserRole } from 'src/constants/UserRole';
import { useUser } from 'src/contexts/user-context';

import { Iconify } from 'src/components/iconify';

// const icon = (name: string) => <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />;

// const ICONS = {
//   job: icon('ic-job'),
//   blog: icon('ic-blog'),
//   chat: icon('ic-chat'),
//   mail: icon('ic-mail'),
//   user: icon('ic-user'),
//   file: icon('ic-file'),
//   lock: icon('ic-lock'),
//   tour: icon('ic-tour'),
//   order: icon('ic-order'),
//   label: icon('ic-label'),
//   blank: icon('ic-blank'),
//   kanban: icon('ic-kanban'),
//   folder: icon('ic-folder'),
//   course: icon('ic-course'),
//   banking: icon('ic-banking'),
//   booking: icon('ic-booking'),
//   invoice: icon('ic-invoice'),
//   product: icon('ic-product'),
//   calendar: icon('ic-calendar'),
//   disabled: icon('ic-disabled'),
//   external: icon('ic-external'),
//   menuItem: icon('ic-menu-item'),
//   ecommerce: icon('ic-ecommerce'),
//   analytics: icon('ic-analytics'),
//   dashboard: icon('ic-dashboard'),
//   parameter: icon('ic-parameter'),
// };

// ---------------------- Admin Menu ----------------------


// ---------------------- Role Based Return ----------------------
export function useNavData() {
  const { user } = useUser();

  if (!user) return [];

  const isAdmin = user.role === UserRole.SK_ADMIN || user.role === UserRole.SK_EMPLOYEE;
  const isSuperAdmin = user.role === UserRole.SK_ADMIN;
  const isVendor = user.role === UserRole.VENDOR_ADMIN;

  const adminNavData = [
    {
      subheader: 'Overview',
      items: [
        {
          title: 'Dashboard',
          path: '/admin/dashboard',
          icon: <Iconify width={18} icon="mage:dashboard-fill" />,
        },
      ],
    },
    {
      subheader: 'Users',
      items: [
        {
          title: 'Users',
          path: '/admin/users',
          icon: <Iconify width={18} icon="fluent:person-tag-48-filled" />,
        },


      ],
    },
    {
      subheader: 'Master Data',
      items: [
        isSuperAdmin && {
          title: 'Admins',
          path: '/admin/admins',
          icon: <Iconify width={18} icon="ri:admin-fill" />,
        },
        {
          title: 'Event Categories',
          path: '/admin/event-categories',
          icon: <Iconify width={18} icon="clarity:event-solid" />,
        },
        {
          title: 'Venue Categories',
          path: '/admin/venue-categories',
          icon: <Iconify width={18} icon="medical-icon:i-interpreter-services" />,
        },
        {
          title: 'Service Categories',
          path: '/admin/service-categories',
          icon: <Iconify width={18} icon="material-symbols:service-toolbox" />,
        },
        {
          title: 'Country & State',
          path: '/admin/country',
          icon: <Iconify width={18} icon="fluent:real-estate-20-filled" />,
        },
        {
          title: 'Amenities',
          path: '/admin/amenities',
          icon: <Iconify width={18} icon="material-symbols:hotel-rounded" />,
        },
        {
          title: 'Banner',
          path: '/admin/banners',
          icon: <Iconify width={18} icon="material-symbols:planner-banner-ad-pt-rounded" />,
        },

        // {
        //   title: 'Venue',
        //   path: '/venue',
        //   icon: <Iconify width={18} icon="fluent-emoji-high-contrast:moon-viewing-ceremony" />,
        // },
      ].filter(Boolean),
    },
    {
      subheader: 'Vendors & Venue',
      items: [
        {
          title: 'Vendors',
          path: '/admin/vendors',
          icon: <Iconify width={18} icon="material-symbols:partner-exchange-outline-rounded" />,
        },
        {
          title: 'Requested Vendors',
          path: '/admin/requested-vendors',
          icon: <Iconify width={18} icon="charm:git-request" />,
        },

        {
          title: 'Venue',
          path: '/admin/venues',
          icon: <Iconify width={18} icon="fluent-emoji-high-contrast:moon-viewing-ceremony" />,
        },
      ],
    },
    {
      subheader: 'Support',
      items: [
        {
          title: 'Query Form',
          path: '/query-form',
          icon: <Iconify icon="mingcute:question-fill" />,
        },
        {
          title: 'Support Ticket',
          path: '/support-ticket',
          icon: <Iconify icon="solar:user-hand-up-bold" />,
        },
      ],
    },
  ];

  // ---------------------- Vendor Menu ----------------------
  const vendorNavData = [
    {
      subheader: 'Overview',
      items: [
        {
          title: 'Home',
          path: '/manage/dashboard',
          icon: <Iconify width={18} icon="ri:pie-chart-line" />,
        },
        // {
        //   title: 'Notifications',
        //   path: '/manage/notifications',
        //   icon: <Iconify width={18} icon="ri:notification-2-line" />,
        // },
      ],
    },
    {
      subheader: user.vendor?.businessType !== 'personal' ? 'Venue Management' : 'Service Management',
      items: [
        ...(user.vendor?.businessType !== 'personal'
          ? [
            {
              title: 'My Venues',
              path: '/manage/venue',
              icon: <Iconify width={18} icon="tabler:building" />,
            },
            {
              title: 'Decors',
              path: '/manage/decor',
              icon: <Iconify width={18} icon="streamline-ultimate:party-decoration-bold" />,
            },
          ]
          : []),
        ...(user.vendor?.businessType !== 'business'
          ? [
            {
              title: 'My Services',
              path: '/manage/add-ons',
              icon: <Iconify width={18} icon="ri:apps-2-ai-line" />,
            },
          ]
          : []),
      ],
    },
    {
      subheader: user.vendor?.businessType === 'personal' ? 'Booking' : 'Booking & Menu',
      items: [
        {
          title: 'Booking Management',
          path: '/manage/booking',
          icon: <Iconify width={18} icon="ri:sticky-note-add-line" />,
        },
        ...(user.vendor?.businessType !== 'personal'
          ? [
            {
              title: 'Menu Items',
              path: '/manage/menu-items',
              icon: <Iconify width={18} icon="mdi:food-outline" />,
            },
            {
              title: 'Menu',
              path: '/manage/menu',
              icon: <Iconify width={18} icon="streamline:task-list" />,
            },
            {
              title: 'Packages',
              path: '/manage/packages',
              icon: <Iconify width={18} icon="grommet-icons:package" />,
            },
          ]
          : []),
      ],
    },
    {
      subheader: 'Customer Interaction',
      items: [
        {
          title: 'FAQ',
          path: '/manage/faq',
          icon: <Iconify width={18} icon="streamline-ultimate:contact-us-faq" />,
        },
        {
          title: 'Contact Forms',
          path: '/manage/contact-form',
          icon: <Iconify width={18} icon="hugeicons:contact-book" />,
        },
      ],
    },
    {
      subheader: 'Support & Settings',
      items: [
        {
          title: 'Query Form',
          path: '/manage/query-form',
          icon: <Iconify icon="ri:settings-3-line" />,
        },
        {
          title: 'Help',
          path: '/manage/support-ticket',
          icon: <Iconify icon="mingcute:question-line" />,
        },
        // {
        //   title: 'Report Issue',
        //   path: '/manage/report',
        //   icon: <Iconify icon="ri:flag-line" />,
        // },
      ],
    },
  ];



  if (isAdmin) return adminNavData;

  if (isVendor) return vendorNavData;

  return [];
}

