import { Header } from './Header';
import { Footer } from './Footer';
import { MiniMusicPlayer } from './MiniMusicPlayer';
import { MobileBottomNav } from './MobileBottomNav';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
      <MiniMusicPlayer />
      <MobileBottomNav />
    </div>
  );
}
