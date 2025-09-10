'use client';

import { useAppContext } from 'src/contexts/app-context';
import { NotFoundView } from 'src/sections/error';

const DashboardPage = () => {
  const { appType } = useAppContext();

  if (appType !== 'crm') {
    return <NotFoundView />;
  }
console.log(appType);
  return (
    <div>
      <h1>Dashboard</h1>
    </div>
  );
};

export default DashboardPage;
