"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useUser } from "src/contexts/user-context";

import { SplashScreen } from "src/components/loading-screen";
// ----------------------------------------------------------------------

type Props = {
  children: React.ReactNode;
};

export default function Layout({ children }: Props) {
  const { isLoading, user } = useUser();
  const Router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      Router.push('/login');
    }
  }, [Router, isLoading, user]);

  if (isLoading || !user) {
    return <SplashScreen />;
  }

  return <>
      {children}
  </>;

}
