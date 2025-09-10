"use client";

import React from "react";

import {SnackbarProvider} from 'src/components/snackbar';

// import {UserProvider} from "../contexts/user-context";
import {AppContextProvider} from "../contexts/app-context";
import ConfirmProvider from "../components/confirm/ConfirmProvider";

import type { AppType} from "../contexts/app-context";
import UserProvider from "src/contexts/user-context";

const Providers = ({children, appType}: { children: React.ReactNode, appType: AppType }) => (
  <SnackbarProvider>
    <ConfirmProvider>
      <AppContextProvider appType={appType}>
        {/* <UserProvider user={user}> */}
          {children}
        {/* </UserProvider> */}
      </AppContextProvider>
    </ConfirmProvider>
  </SnackbarProvider>
)

export default Providers;
