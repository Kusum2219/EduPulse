
import { useEffect, useMemo, useState } from 'react';
import {
  Plus, Search, Pencil, Trash2, X, Users,
  UserCheck, UserRoundSearch, TrendingUp
} from 'lucide-react';
import {
  getLeads, addLead, updateLead, deleteLead
} from '../services/api';

interface Lead {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  source: string | null;
  status: string;
}

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  source: 'Website',
  status: 'New'
};

const inputClass =
  'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadLeads() {
    try {
      setLoading(true);
      const data = await getLeads();
      setLeads(data.leads);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  const converted = leads.filter(l => l.status === 'Converted').length;
  const contacted = leads.filter(l => l.status === 'Contacted').length;
  const conversionRate = leads.length
    ? Math.round((converted / leads.length) * 100)
    : 0;

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch =
        `${lead.name} ${lead.email || ''} ${lead.phone || ''} ${lead.source || ''}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter = filter === 'All' || lead.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [leads, search, filter]);

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEditModal(lead: Lead) {
    setEditingId(lead.id);
    setForm({
      name: lead.name,
      email: lead.email || '',
      phone: lead.phone || '',
      source: lead.source || 'Other',
      status: lead.status
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setSaving(true);

      if (editingId !== null) {
        await updateLead(editingId, form);
      } else {
        await addLead(form);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadLeads();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to save lead');
    } finally {
      setSaving(false);
    }
  }

  async function handleConvert(lead: Lead) {
    if (lead.status === 'Converted') return;

    try {
      await updateLead(lead.id, {
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        source: lead.source,
        status: 'Converted'
      });

      await loadLeads();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Conversion failed');
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this lead permanently?')) return;

    try {
      await deleteLead(id);
      await loadLeads();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  function statusStyle(status: string) {
    if (status === 'Converted') return 'bg-green-50 text-green-700';
    if (status === 'Contacted') return 'bg-amber-50 text-amber-700';
    return 'bg-blue-50 text-blue-700';
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-9">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Leads Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track enquiries, follow-ups and lead conversions
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Lead
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Leads" value={leads.length} icon={<Users size={21}/>} />
        <StatCard title="New Leads" value={leads.filter(l => l.status === 'New').length} icon={<UserRoundSearch size={21}/>} />
        <StatCard title="Contacted" value={contacted} icon={<UserCheck size={21}/>} />
        <StatCard title="Converted" value={converted} icon={<TrendingUp size={21}/>} />
      </div>

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Lead Conversion Rate</p>
            <h2 className="mt-1 text-3xl font-bold">{conversionRate}%</h2>
            <p className="mt-1 text-xs text-slate-400">
              Converted leads / total leads
            </p>
          </div>
          <div className="rounded-xl bg-green-50 p-4 text-green-600">
            <TrendingUp size={26}/>
          </div>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${conversionRate}%` }}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
          <h2 className="font-semibold">Lead Directory</h2>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <div className="relative min-w-48 flex-1">
              <Search size={17} className="absolute left-3 top-3 text-slate-400"/>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search leads..."
                className={`${inputClass} pl-9`}
              />
            </div>

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Converted">Converted</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="m-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Lead</th>
                <th className="px-5 py-4 font-medium">Contact</th>
                <th className="px-5 py-4 font-medium">Source</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center">Loading leads...</td></tr>
              ) : filteredLeads.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">No leads found.</td></tr>
              ) : filteredLeads.map(lead => (
                <tr key={lead.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium">{lead.name}</td>
                  <td className="px-5 py-4 text-slate-500">
                    <div>{lead.email || '—'}</div>
                    <div className="mt-1 text-xs">{lead.phone || ''}</div>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{lead.source || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(lead.status)}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {lead.status !== 'Converted' && (
                        <button
                          onClick={() => handleConvert(lead)}
                          title="Mark as converted"
                          className="text-green-600 hover:text-green-800"
                        >
                          <UserCheck size={18}/>
                        </button>
                      )}
                      <button
                        onClick={() => openEditModal(lead)}
                        title="Edit"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Pencil size={17}/>
                      </button>
                      <button
                        onClick={() => handleDelete(lead.id)}
                        title="Delete"
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={17}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
          Showing {filteredLeads.length} of {leads.length} leads
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingId !== null ? 'Edit Lead' : 'Add New Lead'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400">
                <X size={20}/>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Full Name">
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className={inputClass} placeholder="Enter name"/>
              </FormField>

              <FormField label="Email">
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className={inputClass} placeholder="lead@example.com"/>
              </FormField>

              <FormField label="Phone">
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className={inputClass} placeholder="Phone number"/>
              </FormField>

              <FormField label="Lead Source">
                <select value={form.source} onChange={e => setForm({...form, source: e.target.value})} className={inputClass}>
                  <option>Website</option>
                  <option>Referral</option>
                  <option>Instagram</option>
                  <option>Facebook</option>
                  <option>LinkedIn</option>
                  <option>Other</option>
                </select>
              </FormField>

              <FormField label="Lead Status">
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className={inputClass}>
                  <option>New</option>
                  <option>Contacted</option>
                  <option>Converted</option>
                </select>
              </FormField>

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">
                  Cancel
                </button>
                <button disabled={saving} type="submit" className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
                  {saving ? 'Saving...' : editingId !== null ? 'Update Lead' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">{icon}</div>
      </div>
      <h2 className="mt-4 text-2xl font-bold">{value}</h2>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}
