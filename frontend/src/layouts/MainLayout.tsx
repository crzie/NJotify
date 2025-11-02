import { Outlet } from 'react-router-dom';

import BottomBar from '../components/main/BottomBar';
import Footer from '../components/main/Footer';
import LeftBar from '../components/main/LeftBar';
import RightBar from '../components/main/RightBar';
import TopBar from '../components/main/TopBar';

function MainLayout() {
  return (
    <div
      style={{
        height: '100vh',
        maxHeight: '100vh',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexGrow: 1,
          height: '88%',
        }}
      >
        <LeftBar />
        <div
          style={{
            flexGrow: 1,
            overflowY: 'auto',
            maxHeight: '100%',
          }}
        >
          <TopBar />
          <Outlet />
          <Footer />
        </div>
        <RightBar />
      </div>
      <BottomBar />
    </div>
  );
}

export default MainLayout;
