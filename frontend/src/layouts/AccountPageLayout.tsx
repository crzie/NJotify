import React from 'react';
import { Outlet } from 'react-router-dom';

import AccountNavigationBar from '../components/AccountNavigationBar';
import Footer from '../components/main/Footer';

function AccountPageLayout() {
  return (
    <div className="flex-column full-height">
      <AccountNavigationBar />
      <Outlet />
      <Footer />
    </div>
  );
}

export default AccountPageLayout;
