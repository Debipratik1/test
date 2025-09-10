'use client';

import * as React from 'react';
import {useRouter} from "next/navigation";

import {authService, cookieStorage, authCookieName} from "../request";

import type {UserRole} from "../layouts/config-nav-dashboard";

type User = {
  role: UserRole;
}

export interface UserContextValue {
  user: User | null;
  error: string | null;
  isLoading: boolean;
  checkSession?: () => Promise<void>;
  setState: React.Dispatch<React.SetStateAction<{ user: User | null; error: string | null; isLoading: boolean }>>;
}

export const UserContext = React.createContext<UserContextValue | undefined>(undefined);

export interface UserProviderProps {
  children: React.ReactNode;
}

export function UserProvider({children}: UserProviderProps): React.JSX.Element {
  const Router = useRouter();

  const [state, setState] = React.useState<{ user: User | null; error: string | null; isLoading: boolean }>({
    user: null,
    error: null,
    isLoading: true,
  });

  const checkSession = React.useCallback(async (): Promise<void> => {

    const access_token = cookieStorage.getItem(authCookieName);

    if (!access_token) {
      setState((prev) => ({...prev, user: null, error: null, isLoading: false}));
      return;
    }

    try {

      const data = await authService.validateToken({
        accessToken: access_token,
      });

      setState((prev) => ({
        ...prev,
        user: data ?? null,
        error: null,
        isLoading: false
      }));
    } catch (err) {
      setState((prev) => ({...prev, user: null, error: 'Unauthorised', isLoading: false}));
      Router.push('/login');
    }

    // try {
    //   const { data, error } = await authClient.getUser();

    //   if (error) {
    //     logger.error(error);
    //     setState((prev) => ({ ...prev, user: null, error: 'Something went wrong', isLoading: false }));
    //     return;
    //   }

    //   setState((prev) => ({ ...prev, user: data ?? null, error: null, isLoading: false }));
    // } catch (err) {
    //   logger.error(err);
    //   setState((prev) => ({ ...prev, user: null, error: 'Something went wrong', isLoading: false }));
    // }
  }, []);

  React.useEffect(() => {
    checkSession().catch((err: unknown) => {
      // logger.error(err);
      // noop
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Expected
  }, []);

  return <UserContext.Provider value={{...state, checkSession, setState}}>{children}</UserContext.Provider>;
}

export const UserConsumer = UserContext.Consumer;

export const useUser = (): UserContextValue => {
  const context = React.useContext(UserContext);

  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }

  return context;
}
