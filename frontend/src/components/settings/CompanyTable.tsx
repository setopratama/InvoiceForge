import { useState, useEffect, type FormEvent } from 'react';
import { Plus, Edit2, Trash2, X, Save, Building, Mail, Phone, MapPin, Hash, CreditCard } from 'lucide-react';
import { api } from '../../lib/api';

export default function CompanyTable() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>({
    name: '', address: '', email: '', phone: '', npwp: '',
    bank_info: { bank_name: '', account_number: '', account_name: '' },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const data = await api.getCompanies();
      setCompanies(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', address: '', email: '', phone: '', npwp: '', bank_info: { bank_name: '', account_number: '', account_name: '' } });
    setShowModal(true);
  };

  const openEdit = (company: any) => {
    setEditingId(company.id);
    setForm({
      name: company.name,
      address: company.address,
      email: company.email,
      phone: company.phone || '',
      npwp: company.npwp || '',
      bank_info: { ...company.bank_info },
    });
    setShowModal(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.updateCompany(editingId, form);
      } else {
        await api.createCompany(form);
      }
      setShowModal(false);
      fetchCompanies();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus perusahaan ini?')) return;
    try {
      await api.deleteCompany(id);
      setCompanies(companies.filter(c => c.id !== id));
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="bg-white border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-stone-200 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-widest text-stone-500">
          {companies.length} Perusahaan
        </span>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-stone-900 text-white py-2 px-4 text-xs font-bold uppercase tracking-widest hover:bg-stone-800 transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Perusahaan
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200">
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-stone-500">Perusahaan</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-stone-500">Email</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-stone-500">Bank</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-stone-500 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-stone-400 text-sm italic">Memuat...</td>
              </tr>
            ) : companies.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-stone-400 text-sm italic">Belum ada perusahaan.</td>
              </tr>
            ) : (
              companies.map((c) => (
                <tr key={c.id} className="hover:bg-stone-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-stone-900">{c.name}</div>
                    <div className="text-[10px] text-stone-400 mt-0.5">{c.npwp ? `NPWP: ${c.npwp}` : ''}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-stone-600">{c.email}</td>
                  <td className="px-6 py-4 text-sm text-stone-600 font-mono-industrial">{c.bank_info?.bank_name} - {c.bank_info?.account_number}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(c)} className="p-2 text-stone-400 hover:text-stone-900 transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(c.id)} className="p-2 text-stone-400 hover:text-red-600 transition-colors" title="Hapus">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-stone-200">
              <h3 className="text-sm font-bold uppercase tracking-widest">
                {editingId ? 'Edit Perusahaan' : 'Tambah Perusahaan'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-stone-400 hover:text-stone-900">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Nama Perusahaan</label>
                <input required type="text" className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                  value={form.name} onChange={(e: any) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Alamat</label>
                <textarea required rows={2} className="w-full border border-stone-200 p-3 text-sm focus:outline-none focus:border-stone-900 transition-colors resize-none"
                  value={form.address} onChange={(e: any) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Email</label>
                  <input required type="email" className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                    value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Telepon</label>
                  <input type="text" className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                    value={form.phone} onChange={(e: any) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">NPWP (opsional)</label>
                <input type="text" className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 font-mono-industrial transition-colors"
                  value={form.npwp} onChange={(e: any) => setForm({ ...form, npwp: e.target.value })} />
              </div>
              <div className="pt-4 border-t border-stone-100">
                <div className="flex items-center gap-2 text-stone-400 mb-4">
                  <CreditCard className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Informasi Bank</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-stone-400">Nama Bank</label>
                    <input required type="text" className="w-full border-b border-stone-200 py-1 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                      value={form.bank_info.bank_name} onChange={(e: any) => setForm({ ...form, bank_info: { ...form.bank_info, bank_name: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-stone-400">Nomor Rekening</label>
                    <input required type="text" className="w-full border-b border-stone-200 py-1 text-sm focus:outline-none focus:border-stone-900 font-mono-industrial transition-colors"
                      value={form.bank_info.account_number} onChange={(e: any) => setForm({ ...form, bank_info: { ...form.bank_info, account_number: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-stone-400">Atas Nama</label>
                    <input required type="text" className="w-full border-b border-stone-200 py-1 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                      value={form.bank_info.account_name} onChange={(e: any) => setForm({ ...form, bank_info: { ...form.bank_info, account_name: e.target.value } })} />
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-stone-100 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)}
                  className="py-2 px-6 text-xs font-bold uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors">
                  Batal
                </button>
                <button type="submit" disabled={saving}
                  className="flex items-center gap-2 bg-stone-900 text-white py-2 px-6 text-xs font-bold uppercase tracking-widest hover:bg-stone-800 transition-colors disabled:opacity-50">
                  <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
