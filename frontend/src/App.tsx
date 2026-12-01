import { Routes, Route, useParams, Link } from 'react-router';
import { ChevronLeft, Settings, Building } from 'lucide-react';
import BaseLayout from './layouts/BaseLayout';
import DashboardPage from './pages/DashboardPage';
import ChangelogPage from './pages/ChangelogPage';
import InvoiceTable from './components/invoice/InvoiceTable';
import InvoiceEditor from './components/invoice/InvoiceEditor';
import ClientTable from './components/client/ClientTable';
import ClientForm from './components/client/ClientForm';
import PICTable from './components/pic/PICTable';
import PICForm from './components/pic/PICForm';
import SettingsForm from './components/settings/SettingsForm';
import CompanyTable from './components/settings/CompanyTable';

const backLinkClass =
  'flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-stone-400 hover:text-stone-900 transition-colors mb-4';

function InvoiceEditPage() {
  const { id } = useParams();
  return (
    <BaseLayout title={id ? `Invoice ${id}` : 'Create Invoice'}>
      <div className="mb-10 flex items-center justify-between no-print">
        <div>
          <Link to="/invoice" className={backLinkClass}>
            <ChevronLeft className="w-3 h-3" /> Back to List
          </Link>
          <h1 className="text-3xl font-bold tracking-tight uppercase">{id ? 'Invoice Editor' : 'New Invoice'}</h1>
        </div>
      </div>
      <InvoiceEditor key={id ?? 'new'} invoiceId={id} />
    </BaseLayout>
  );
}

function InvoiceListPage() {
  return (
    <BaseLayout title="Invoices">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight uppercase">Invoices</h1>
        <p className="text-stone-500 mt-2">Create and manage your professional service invoices.</p>
      </div>
      <InvoiceTable />
    </BaseLayout>
  );
}

function ClientListPage() {
  return (
    <BaseLayout title="Clients">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight uppercase">Clients</h1>
        <p className="text-stone-500 mt-2">Manage your client database and their billing information.</p>
      </div>
      <ClientTable />
    </BaseLayout>
  );
}

function ClientFormPage({ edit }: { edit: boolean }) {
  const { id } = useParams();
  return (
    <BaseLayout title={edit ? `Edit Client ${id}` : 'Add Client'}>
      <div className="mb-10">
        <Link to="/client" className={backLinkClass}>
          <ChevronLeft className="w-3 h-3" /> Back to List
        </Link>
        <h1 className="text-3xl font-bold tracking-tight uppercase">{edit ? 'Edit Client' : 'New Client'}</h1>
      </div>
      <ClientForm key={id ?? 'new'} clientId={edit ? id : undefined} />
    </BaseLayout>
  );
}

function PICListPage() {
  return (
    <BaseLayout title="PIC Management">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight uppercase">PIC Management</h1>
        <p className="text-stone-500 mt-2">Manage internal staff responsible for signing and managing invoices.</p>
      </div>
      <PICTable />
    </BaseLayout>
  );
}

function PICFormPage({ edit }: { edit: boolean }) {
  const { id } = useParams();
  return (
    <BaseLayout title={edit ? `Edit PIC ${id}` : 'Add PIC'}>
      <div className="mb-10">
        <Link to="/pic" className={backLinkClass}>
          <ChevronLeft className="w-3 h-3" /> Back to List
        </Link>
        <h1 className="text-3xl font-bold tracking-tight uppercase">{edit ? 'Edit PIC' : 'New PIC'}</h1>
      </div>
      <PICForm key={id ?? 'new'} picId={edit ? id : undefined} />
    </BaseLayout>
  );
}

function SettingsPage() {
  return (
    <BaseLayout title="Settings">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight uppercase flex items-center gap-3">
          <Settings className="w-8 h-8" /> Pengaturan
        </h1>
        <p className="text-stone-500 mt-2 text-sm">Konfigurasi global aplikasi, PPN, dan identitas perusahaan.</p>
      </div>
      <div className="max-w-4xl">
        <SettingsForm />
      </div>
    </BaseLayout>
  );
}

function CompaniesPage() {
  return (
    <BaseLayout title="Companies">
      <div className="mb-10">
        <Link to="/settings" className={backLinkClass}>
          ← Back to Settings
        </Link>
        <h1 className="text-3xl font-bold tracking-tight uppercase flex items-center gap-3">
          <Building className="w-8 h-8" /> Perusahaan
        </h1>
        <p className="text-stone-500 mt-2 text-sm">Kelola data perusahaan untuk ditampilkan di invoice.</p>
      </div>
      <CompanyTable />
    </BaseLayout>
  );
}

function NotFoundPage() {
  return (
    <BaseLayout title="Not Found">
      <div className="text-center py-20 text-stone-400 text-sm">Page not found.</div>
    </BaseLayout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />

      <Route path="/invoice" element={<InvoiceListPage />} />
      <Route path="/invoice/create" element={<InvoiceEditPage />} />
      <Route path="/invoice/:id" element={<InvoiceEditPage />} />

      <Route path="/client" element={<ClientListPage />} />
      <Route path="/client/create" element={<ClientFormPage edit={false} />} />
      <Route path="/client/:id" element={<ClientFormPage edit />} />

      <Route path="/pic" element={<PICListPage />} />
      <Route path="/pic/create" element={<PICFormPage edit={false} />} />
      <Route path="/pic/:id" element={<PICFormPage edit />} />

      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/settings/companies" element={<CompaniesPage />} />

      <Route path="/changelog" element={<ChangelogPage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
