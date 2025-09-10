'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

import { vendorService } from 'src/request';
import { UserRole } from 'src/constants/UserRole';
import { useUser } from 'src/contexts/user-context';
import { DashboardLayout } from 'src/layouts/dashboard';

import { SplashScreen } from 'src/components/loading-screen';

import { NotFoundView } from "../../sections/error";
import { useAppContext } from "../../contexts/app-context";
import Navbar from 'src/sections/web/navbar';
import { Box } from '@mui/material';

type Props = {
  children: React.ReactNode;
};

export default function Layout({ children }: Props) {
  const { isLoading, user } = useUser();
  const router = useRouter();
  const [vendorChecked, setVendorChecked] = useState(false);
  const pathname = usePathname();
  const { appType } = useAppContext();
  return (

     <html lang="en">
      <body>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FAFAFA',
            height:'100%',
             minHeight: '100vh',
          }}
        >
          <Navbar />

          <Box
            component="main"
            sx={{
              flex: 1,
              px: { xs: 2, md: 4 },
              py: { xs: 2, md: 3 },
            }}
          >
            {children}
          </Box>
        </Box>
      </body>
    </html>
  );
}
