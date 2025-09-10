'use client';

import { useState, useEffect } from 'react';
import { useRouter , usePathname } from 'next/navigation';

import { vendorService } from 'src/request';
import { UserRole } from 'src/constants/UserRole';
import { useUser } from 'src/contexts/user-context';
import { DashboardLayout } from 'src/layouts/dashboard';

import { SplashScreen } from 'src/components/loading-screen';

import {NotFoundView} from "../../sections/error";
import {useAppContext} from "../../contexts/app-context";
import {useCrmNavData} from "../../layouts/config-nav-crm";
import { CrmLayout } from 'src/layouts/dashboard/crm-layout';

type Props = {
  children: React.ReactNode;
};

export default function Layout({ children }: Props) {
  const { isLoading, user } = useUser();
  const router = useRouter();
  const [vendorChecked, setVendorChecked] = useState(false);
  const pathname = usePathname();
  const { appType } = useAppContext();
  const crmNav = useCrmNavData();

  // const libraries: ("places")[] = ['places'];
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    const checkVendorKYC = async () => {
      if (user?.role !== UserRole.VENDOR_ADMIN) {
        setVendorChecked(true);
        return;
      }

      try {
        const res = await vendorService.find({
          createdBy: user._id,
        });

        const vendor = res?.data?.[0];

        if (vendor?.kycStatus === 'approved') {
          if (pathname === '/' || pathname === '/kyc') {
            router.push('/dashboard');
          }
        } else if (pathname !== '/kyc') {
            router.push('/kyc');
          }
      } catch (error) {
        console.error('Failed to fetch vendor data:', error);
        if (pathname !== '/kyc') {
          router.push('/kyc');
        }
      } finally {
        setVendorChecked(true);
      }
    };

    if (user?._id) {
      checkVendorKYC();
    }
  }, [user, pathname, router]);

  // if (appType !== 'crm') {
  //   return <NotFoundView />;
  // }

  if (isLoading || !user || (user?.role === UserRole.VENDOR_ADMIN && !vendorChecked)) {
    return <SplashScreen />;
  }

  return (
    <CrmLayout data={{ nav: crmNav }}>
          {children}
    </CrmLayout>
  );
}
