import BottomNav from './BottomNav';

export default function PageWrapper({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 transition-colors duration-200">
      {/* pb-24 ensures content doesn't get hidden behind the fixed bottom nav */}
      <main className="pb-24 pt-safe">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}