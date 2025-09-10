'use client';
import React, { createContext, useContext } from 'react';

export type User = {
  role: string;
  // Add more fields
};

interface UserContextValue {
  user: User | null;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

interface Props {
  children: React.ReactNode;
  user: User | null;
}

export default function UserProvider({ children, user }: Props) {
  return <UserContext.Provider value={{ user }}>{children}</UserContext.Provider>;
}

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within Providers');
  return context;
};

console.log(useUser);