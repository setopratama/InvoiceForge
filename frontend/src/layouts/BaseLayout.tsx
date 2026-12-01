import { useEffect, type ReactNode } from 'react';
import Sidebar from '../components/shared/Sidebar';
import Navbar from '../components/shared/Navbar';

interface Props {
  title: string;
  children: ReactNode;
}

export default function BaseLayout({ title, children }: Props) {
  useEffect(() => {
    document.title = `${title} | InvoiceForge`;
  }, [title]);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="no-print">
        <Navbar />
      </div>
      <div className="flex flex-1 overflow-hidden">
        <div className="no-print">
          <Sidebar />
        </div>
        <main className="flex-1 overflow-y-auto p-6 md:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
