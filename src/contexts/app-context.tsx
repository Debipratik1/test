'use client';

import React, {useMemo} from 'react';

export type AppType = 'crm' | 'dashboard';

export interface AppContextValue {
  appType: AppType;
}

export const AppContext = React.createContext<AppContextValue | undefined>(undefined);

export interface AppContextProviderProps {
  children: React.ReactNode;
  appType: AppType;
}

export function AppContextProvider({children, appType}: AppContextProviderProps): React.JSX.Element {

  const contextValue = useMemo<AppContextValue>(() => {
    const validAppTypes: AppType[] = ['crm', 'dashboard'];
    if (!validAppTypes.includes(appType)) {
      return { appType: 'dashboard' };
    }
    return { appType };
  }, [appType]);

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export const AppContextConsumer = AppContext.Consumer;

export const useAppContext = (): AppContextValue => {
  const context = React.useContext(AppContext);

  if (context === undefined) {
    throw new Error('useAppContext must be used within a AppContextProvider');
  }

  return context;
}
