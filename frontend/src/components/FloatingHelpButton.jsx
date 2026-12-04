import { Link, useLocation } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';

export default function FloatingHelpButton() {
  const location = useLocation();
  if (location.pathname === '/issues') {
    return null;
  }

  return (
    <Link
      to="/issues"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-slate-900/25 ring-2 ring-white transition-all hover:-translate-y-0.5 hover:bg-blue-700"
    >
      <LifeBuoy className="h-4 w-4 text-amber-300" />
      <span>Need Help? Report Issue</span>
    </Link>
  );
}
