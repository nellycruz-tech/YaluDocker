import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';
import Header from './Header';
import Footer from './Footer';
import LamborghiniShop from '../components/LamborghiniShop';

const MainLayout = ({ user, cartCount, onLogout, openAuthModal }) => {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-theme-page text-text-primary" id="app-wrapper">
      <Header
        user={user}
        cartCount={cartCount}
        onLogout={onLogout}
        openAuthModal={openAuthModal}
        onOpenCart={() => setCartOpen(true)}
      />
      <LamborghiniShop isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <div className="flex-1 flex flex-col">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};

MainLayout.propTypes = {
  user: PropTypes.shape({ displayName: PropTypes.string }),
  cartCount: PropTypes.number,
  onLogout: PropTypes.func,
  openAuthModal: PropTypes.func,
};

MainLayout.defaultProps = {
  user: null,
  cartCount: 0,
  onLogout: () => {},
  openAuthModal: () => {},
};

export default MainLayout;