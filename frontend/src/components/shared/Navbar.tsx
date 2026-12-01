import { Link } from 'react-router';
import { FileText } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="h-16 border-b border-stone-200 bg-white flex items-center px-6 justify-between z-20">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-stone-900 flex items-center justify-center">
          <FileText className="text-white w-5 h-5" />
        </div>
        <span className="font-bold tracking-tighter text-xl uppercase">InvoiceForge</span>
      </div>

      <div className="flex items-center gap-4">
        <Link to="/changelog" className="text-xs font-medium uppercase tracking-widest text-stone-400 hover:text-stone-900 transition-colors">
          v1.0.0
        </Link>
      </div>
    </nav>
  );
}
