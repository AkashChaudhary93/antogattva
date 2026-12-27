import { useCallback, useEffect, useState } from 'react';
import { CartProvider } from './context/CartContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { DonatePage } from './pages/DonatePage';
import { ShopPage } from './pages/ShopPage';
import { AdminPage } from './pages/AdminPage';
import type { AppRoute } from './types';

function resolveRoute(pathname: string): AppRoute {
  if (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/antogatva/admin' ||
    pathname === '/antogattva/admin'
  ) {
    return '/admin';
  }
  if (pathname === '/donate' || pathname.startsWith('/donate/')) return '/donate';
  if (pathname === '/shop' || pathname.startsWith('/shop/')) return '/shop';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveRoute(window.location.pathname));
  const [donateCause, setDonateCause] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (nextRoute: AppRoute, sectionId?: string, cause?: string) => {
      if (cause) {
        setDonateCause(cause);
      } else if (nextRoute !== '/donate') {
        setDonateCause(undefined);
      }

      const targetUrl = sectionId ? `${nextRoute}#${sectionId}` : nextRoute;
      if (window.location.pathname + window.location.hash !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }

      setRoute(nextRoute);

      if (sectionId) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            const el = document.getElementById(sectionId);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 40);
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  if (route === '/admin') {
    return <AdminPage onNavigate={navigate} />;
  }

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#231C19]">
        <Header currentRoute={route} onNavigate={navigate} />
        <main className="flex-1">
          {route === '/' && <HomePage onNavigate={navigate} />}
          {route === '/donate' && (
            <DonatePage initialCause={donateCause} onNavigate={navigate} />
          )}
          {route === '/shop' && <ShopPage />}
        </main>
        <Footer onNavigate={navigate} />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
