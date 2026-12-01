import { useState, useEffect, type FormEvent } from 'react';
import { Save, Building, CreditCard, Info, Percent } from 'lucide-react';
import { api } from '../../lib/api';

export default function SettingsForm() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings(settings);
      alert('Pengaturan berhasil disimpan');
    } catch (e: any) {
      console.error('Settings Save failed:', e);
      api.logError({ 
        message: 'Settings Update failed', 
        details: `Error: ${e.message}, Data: ${JSON.stringify(settings)}` 
      });
      alert('Error: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-stone-400 italic">Memuat pengaturan...</div>;
  if (!settings) return <div className="p-10 text-center text-red-500 italic">Gagal memuat pengaturan.</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {/* PPN & Currency */}
      <section className="bg-white border border-stone-200 p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-4">
          <div className="flex items-center gap-2 text-stone-400">
            <Percent className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Pajak & Mata Uang</span>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Aktifkan PPN</span>
            <div className="relative">
              <input 
                type="checkbox" 
                className="sr-only" 
                checked={settings.enable_tax}
                onChange={(e: any) => setSettings({ ...settings, enable_tax: e.target.checked })}
              />
              <div className={`block w-10 h-6 rounded-full transition-colors ${settings.enable_tax ? 'bg-stone-900' : 'bg-stone-300'}`}></div>
              <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.enable_tax ? 'translate-x-4' : ''}`}></div>
            </div>
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className={`space-y-2 transition-opacity ${!settings.enable_tax ? 'opacity-50 pointer-events-none' : ''}`}>
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Nilai PPN (%)</label>
            <input 
              type="number"
              className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors font-mono-industrial"
              value={settings.ppn}
              disabled={!settings.enable_tax}
              onChange={(e: any) => setSettings({ ...settings, ppn: parseFloat(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Mata Uang</label>
            <input 
              type="text"
              className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors"
              value={settings.currency}
              onChange={(e: any) => setSettings({ ...settings, currency: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Company Identity */}
      <section className="bg-white border border-stone-200 p-8 space-y-6">
        <div className="flex items-center gap-2 text-stone-400 mb-2">
          <Building className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Identitas Perusahaan</span>
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Nama Perusahaan</label>
            <input 
              type="text"
              className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors font-bold"
              value={settings.company_name}
              onChange={(e: any) => setSettings({ ...settings, company_name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Alamat</label>
            <textarea 
              className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors resize-none"
              rows={2}
              value={settings.company_address}
              onChange={(e: any) => setSettings({ ...settings, company_address: e.target.value })}
            ></textarea>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Email</label>
              <input 
                type="email"
                className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors"
                value={settings.company_email}
                onChange={(e: any) => setSettings({ ...settings, company_email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Nomer Telpon</label>
              <input 
                type="text"
                className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors"
                value={settings.company_phone}
                onChange={(e: any) => setSettings({ ...settings, company_phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">NPWP</label>
              <input 
                type="text"
                className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors font-mono-industrial"
                value={settings.company_npwp}
                onChange={(e: any) => setSettings({ ...settings, company_npwp: e.target.value })}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Default Payment Info */}
      <section className="bg-white border border-stone-200 p-8 space-y-6">
        <div className="flex items-center gap-2 text-stone-400 mb-2">
          <CreditCard className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Informasi Pembayaran Default</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Nama Bank</label>
            <input 
              type="text"
              className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors"
              value={settings.bank_info.bank_name}
              onChange={(e: any) => setSettings({ ...settings, bank_info: { ...settings.bank_info, bank_name: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Nomor Rekening</label>
            <input 
              type="text"
              className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors font-mono-industrial"
              value={settings.bank_info.account_number}
              onChange={(e: any) => setSettings({ ...settings, bank_info: { ...settings.bank_info, account_number: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Atas Nama</label>
            <input 
              type="text"
              className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors"
              value={settings.bank_info.account_name}
              onChange={(e: any) => setSettings({ ...settings, bank_info: { ...settings.bank_info, account_name: e.target.value } })}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end pt-6">
        <button 
          type="submit"
          disabled={saving}
          className="flex items-center gap-3 bg-stone-900 text-white px-10 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-stone-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg"
        >
          <Save className={`w-4 h-4 ${saving ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'}`} />
          {saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
        </button>
      </div>
    </form>
  );
}
