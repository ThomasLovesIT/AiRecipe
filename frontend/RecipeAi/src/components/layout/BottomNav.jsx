import { NavLink } from 'react-router-dom';
import { ChefHat, BookOpen, User } from 'lucide-react';

export default function BottomNav() {
  const navItems = [
    { path: '/', icon: ChefHat, label: 'Generate' },
    { path: '/cookbook', icon: BookOpen, label: 'Cookbook' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 z-50 transition-colors duration-200">
      <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between pb-safe">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-16 h-full space-y-1 transition-colors ${
                isActive
                  ? 'text-amber-500'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`
            }
          >
            <Icon className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-medium tracking-wide">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}