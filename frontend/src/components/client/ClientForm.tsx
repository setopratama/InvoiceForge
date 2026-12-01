import { useState, useEffect, type FormEvent } from 'react';
import { Save, ChevronLeft, Building, Mail, Phone, MapPin, Hash, User } from 'lucide-react';
import { api } from '../../lib/api';

interface Props {
  clientId?: string;
}

export default function ClientForm({ clientId }: Props) {
  const [loading, setLoading] = useState(!!clientId);
  const [pics, setPics] = useState<any[]>([]);
  const [formData, setFormData] = useState<any>({
    name: '',
    email: '',
    phone: '',
    address: '',
    npwp: '',
    type: 'corporate',
    pic_id: ''
  });

  useEffect(() => {
    fetchPICs();
    if (clientId) {
      fetchClient();
    }
  }, [clientId]);

  const fetchPICs = async () => {
    try {
      const data = await api.getPICs();
      setPics(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchClient = async () => {
    try {
      const data = await api.getClient(clientId!);
      setFormData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (clientId) {
        await api.updateClient(clientId, formData);
        alert('Client updated successfully');
      } else {
        await api.createClient(formData);
        window.location.href = '/client';
      }
    } catch (e: any) {
      console.error('Client Save failed:', e);
      api.logError({ 
        message: 'Client Operation failed', 
        details: `ID: ${clientId || 'NEW'}, Error: ${e.message}, Data: ${JSON.stringify(formData)}` 
      });
      alert(e.message);
    }
  };

  if (loading) return <div className="p-10 text-center text-stone-400 italic">Loading client...</div>;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl bg-white border border-stone-200 shadow-sm p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2 md:col-span-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
            <Building className="w-3 h-3" /> Client Name
          </label>
          <input 
            type="text" 
            required
            className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors"
            value={formData.name}
            onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
            Type
          </label>
          <div className="flex gap-4 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input 
                type="radio" 
                name="type" 
                value="corporate" 
                checked={formData.type === 'corporate'}
                onChange={() => setFormData({ ...formData, type: 'corporate' })}
              />
              Corporate
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input 
                type="radio" 
                name="type" 
                value="individual" 
                checked={formData.type === 'individual'}
                onChange={() => setFormData({ ...formData, type: 'individual' })}
              />
              Individual
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
            <User className="w-3 h-3" /> Default PIC
          </label>
          <select 
            className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 bg-transparent transition-colors"
            value={formData.pic_id}
            onChange={(e: any) => setFormData({ ...formData, pic_id: e.target.value })}
          >
            <option value="">No Default PIC</option>
            {pics.map(p => <option value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
            <Mail className="w-3 h-3" /> Email Address
          </label>
          <input 
            type="email" 
            required
            className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors"
            value={formData.email}
            onChange={(e: any) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
            <Phone className="w-3 h-3" /> Phone Number
          </label>
          <input 
            type="text" 
            className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors"
            value={formData.phone}
            onChange={(e: any) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
            <MapPin className="w-3 h-3" /> Office Address
          </label>
          <textarea 
            required
            className="w-full border border-stone-200 p-3 text-sm focus:outline-none focus:border-stone-900 transition-colors resize-none"
            rows={3}
            value={formData.address}
            onChange={(e: any) => setFormData({ ...formData, address: e.target.value })}
          ></textarea>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-stone-500 flex items-center gap-1.5">
            <Hash className="w-3 h-3" /> NPWP (Optional)
          </label>
          <input 
            type="text" 
            className="w-full border-b border-stone-200 py-2 text-sm focus:outline-none focus:border-stone-900 font-mono-industrial transition-colors"
            placeholder="00.000.000.0-000.000"
            value={formData.npwp}
            onChange={(e: any) => setFormData({ ...formData, npwp: e.target.value })}
          />
        </div>
      </div>

      <div className="pt-6 border-t border-stone-100 flex justify-end">
        <button 
          type="submit"
          className="flex items-center justify-center gap-2 bg-stone-900 text-white py-3 px-8 text-xs font-bold uppercase tracking-widest hover:bg-stone-800 transition-colors"
        >
          <Save className="w-4 h-4" />
          {clientId ? 'Update Client' : 'Save Client'}
        </button>
      </div>
    </form>
  );
}
