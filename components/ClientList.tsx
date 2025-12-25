
import React, { useState, useEffect, useMemo } from 'react';
import { Client } from '../types';
import { generateId, formatCurrency, formatDate } from '../utils';
import { supabase } from '../services/supabaseClient';
import { Search, MapPin, ArrowLeft, X, RefreshCw, UserPlus, Printer, Database, Loader2, AlertTriangle } from 'lucide-react';

interface ClientListProps {
  clients: Client[];
  onSaveClient: (client: Client) => void;
  initialSelectedClientId?: string | null;
  onClearSelection?: () => void;
  companyId?: string;
}

const ClientList: React.FC<ClientListProps> = ({ clients, onSaveClient, initialSelectedClientId, onClearSelection, companyId }) => {
  const [view, setView] = useState<'LIST' | 'FORM' | 'DETAILS'>('LIST');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState<Partial<Client>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [dbClients, setDbClients] = useState<Client[]>([]);
  const [activeEmpresaId, setActiveEmpresaId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    inicializarSupabase();
  }, []);

  useEffect(() => {
    if (initialSelectedClientId) {
        const found = clients.find(c => c.id === initialSelectedClientId);
        if (found) {
            setSelectedClient(found);
            setView('DETAILS');
        }
    }
  }, [initialSelectedClientId, clients]);

  async function inicializarSupabase() {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      let { data: empresas, error: empError } = await supabase
        .from('empresas')
        .select('id')
        .limit(1);

      let currentEmpId = '';

      if (empError) {
        const msg = empError.message || JSON.stringify(empError);
        console.error("Erro ao buscar empresa:", msg);
        setErrorMessage(`Falha ao conectar com o banco: ${msg}`);
      } else if (empresas && empresas.length > 0) {
        currentEmpId = empresas[0].id;
      } else {
        const { data: newEmp, error: createEmpError } = await supabase
          .from('empresas')
          .insert({
            nome: 'C & V - COMERCIO GERAL',
            nif: '5000780316'
          })
          .select()
          .single();
        
        if (createEmpError) {
            console.error("Erro ao criar empresa padrão:", createEmpError.message);
        } else if (newEmp) {
            currentEmpId = newEmp.id;
        }
      }

      if (currentEmpId) {
          setActiveEmpresaId(currentEmpId);
      }

      await carregarClientesSupabase();
    } catch (err: any) {
      console.error("Falha na inicialização:", err.message || JSON.stringify(err));
      setErrorMessage("Erro de rede ou permissão ao acessar o banco.");
    } finally {
      setIsLoading(false);
    }
  }

  async function carregarClientesSupabase() {
    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('nome', { ascending: true });

      if (error) {
        const msg = error.message || JSON.stringify(error);
        console.error("Erro ao buscar clientes:", msg);
        setErrorMessage(`Erro ao carregar lista cloud: ${msg}`);
        return;
      }

      if (data) {
        const mapped: Client[] = data.map(c => ({
          id: c.id,
          name: c.nome || 'Sem Nome',
          email: c.email || '',
          phone: c.telefone || '',
          vatNumber: c.nif || '999999999',
          address: c.endereco || '',
          city: 'Luanda', 
          country: 'Angola',
          accountBalance: 0,
          transactions: []
        }));
        
        setDbClients(mapped);
        
        mapped.forEach(c => {
            const exists = clients.find(existing => existing.id === c.id);
            if (!exists) {
                onSaveClient(c);
            }
        });
      }
    } catch (err: any) {
      console.error("Erro inesperado ao carregar:", err.message || JSON.stringify(err));
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return alert('Nome é obrigatório');
    
    let empId = activeEmpresaId;
    if (!empId) {
        const { data: empresas } = await supabase.from('empresas').select('id').limit(1);
        if (empresas && empresas.length > 0) {
            empId = empresas[0].id;
            setActiveEmpresaId(empId);
        }
    }

    if (!empId) return alert('Erro: Nenhuma empresa configurada no banco de dados. Contacte o suporte.');

    setIsLoading(true);
    setErrorMessage(null);
    
    const payload: any = {
      nome: formData.name,
      email: formData.email || '',
      telefone: formData.phone || '',
      nif: formData.vatNumber || '999999999',
      endereco: formData.address || '',
      empresa_id: empId 
    };

    if (formData.id) {
      payload.id = formData.id;
    }

    try {
      const { data, error } = await supabase
        .from('clientes')
        .upsert(payload)
        .select();

      if (error) {
        const msg = error.message || JSON.stringify(error);
        console.error("Erro ao salvar no Supabase:", msg);
        setErrorMessage(`Erro ao persistir na nuvem: ${msg}`);
        alert(`Erro de Sincronização Cloud: ${msg}`);
      } else {
          const savedData = data?.[0];
          const syncClient: Client = {
            id: savedData?.id || formData.id || generateId(),
            name: savedData?.nome || formData.name!,
            vatNumber: savedData?.nif || formData.vatNumber || '999999999',
            email: savedData?.email || formData.email || '',
            phone: savedData?.telefone || formData.phone || '',
            address: savedData?.endereco || formData.address || '',
            city: 'Luanda',
            country: 'Angola',
            accountBalance: 0,
            transactions: []
          };

          onSaveClient(syncClient);
          setDbClients(prev => {
              const filtered = prev.filter(c => c.id !== syncClient.id);
              return [syncClient, ...filtered];
          });
          setView('LIST');
          setFormData({});
      }
    } catch (err: any) {
      console.error("Erro inesperado:", err.message || JSON.stringify(err));
    } finally {
      setIsLoading(false);
    }
  };

  const allDisplayClients = useMemo(() => {
    const combined = [...dbClients, ...clients];
    const unique = Array.from(new Map(combined.map(c => [c.id, c])).values());
    return unique.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.vatNumber.includes(searchTerm)
    );
  }, [dbClients, clients, searchTerm]);

  return (
    <div className="space-y-4 animate-in fade-in h-full flex flex-col">
      {view === 'LIST' && (
        <>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <div>
              <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                Gestão de Clientes
                {isLoading && <RefreshCw size={16} className="animate-spin text-blue-500"/>}
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Database size={12}/> Sincronizado com Supabase Cloud
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={carregarClientesSupabase} className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition text-sm font-bold flex items-center gap-2">
                <RefreshCw size={16}/> Sincronizar
              </button>
              <button onClick={() => { setFormData({}); setView('FORM'); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-bold flex items-center gap-2 shadow-lg">
                <UserPlus size={16}/> Novo Cliente
              </button>
            </div>
          </div>

          {errorMessage && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-100 flex items-center gap-2 text-sm">
                  <AlertTriangle size={16}/> {errorMessage}
              </div>
          )}

          <div className="bg-white p-3 border border-slate-200 rounded-lg flex items-center gap-3 shadow-sm">
            <Search className="text-slate-400" size={18}/>
            <input 
              className="flex-1 outline-none text-sm" 
              placeholder="Pesquisar por nome ou NIF..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm flex-1">
            <table className="w-full text-left text-xs" id="tabela-clientes">
              <thead className="bg-slate-700 text-white font-bold uppercase">
                <tr>
                  <th className="p-3 w-16">ID</th>
                  <th className="p-3">Nome / Entidade</th>
                  <th className="p-3">NIF</th>
                  <th className="p-3">Telefone</th>
                  <th className="p-3">Email</th>
                  <th className="p-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allDisplayClients.map(c => (
                  <tr key={c.id} className="hover:bg-blue-50 transition-colors">
                    <td className="p-3 font-mono text-slate-400">#{c.id.toString().substring(0,4)}</td>
                    <td className="p-3 font-bold text-slate-800">{c.name}</td>
                    <td className="p-3 font-mono text-slate-600">{c.vatNumber}</td>
                    <td className="p-3">{c.phone || '---'}</td>
                    <td className="p-3 text-slate-500">{c.email || '---'}</td>
                    <td className="p-3 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => { setSelectedClient(c); setView('DETAILS'); }} className="text-blue-600 font-bold hover:underline">Ver</button>
                        <button onClick={() => { setFormData(c); setView('FORM'); }} className="text-slate-600 font-bold hover:underline">Editar</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {allDisplayClients.length === 0 && !isLoading && (
                    <tr>
                        <td colSpan={6} className="p-12 text-center text-slate-400 italic bg-slate-50">
                            Nenhum cliente encontrado.
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {view === 'FORM' && (
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 my-auto">
          <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <UserPlus size={20}/> {formData.id ? 'Editar Cadastro Cloud' : 'Novo Cadastro Cloud'}
            </h3>
            <button onClick={() => setView('LIST')} className="hover:bg-slate-800 p-1 rounded-full"><X/></button>
          </div>
          <form onSubmit={handleSave} className="p-8 space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Nome / Razão Social *</label>
                <input required className="w-full border-b-2 border-slate-200 p-2 outline-none focus:border-blue-600 transition-colors bg-slate-50 font-bold" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">NIF</label>
                  <input className="w-full border-b-2 border-slate-200 p-2 outline-none focus:border-blue-600 transition-colors bg-slate-50" value={formData.vatNumber || ''} onChange={e => setFormData({...formData, vatNumber: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Telefone</label>
                  <input className="w-full border-b-2 border-slate-200 p-2 outline-none focus:border-blue-600 transition-colors bg-slate-50" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Email</label>
                  <input type="email" className="w-full border-b-2 border-slate-200 p-2 outline-none focus:border-blue-600 transition-colors bg-slate-50" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Endereço</label>
                  <input className="w-full border-b-2 border-slate-200 p-2 outline-none focus:border-blue-600 transition-colors bg-slate-50" value={formData.address || ''} onChange={e => setFormData({...formData, address: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-6 border-t">
              <button type="button" onClick={() => setView('LIST')} className="px-6 py-2 border rounded-lg hover:bg-slate-50 font-medium">Cancelar</button>
              <button type="submit" disabled={isLoading} className="px-8 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
                {isLoading ? <RefreshCw size={16} className="animate-spin"/> : null}
                {formData.id ? 'Atualizar Cloud' : 'Gravar Supabase'}
              </button>
            </div>
          </form>
        </div>
      )}

      {view === 'DETAILS' && selectedClient && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden animate-in slide-in-from-right flex-1 flex flex-col">
          <div className="p-6 border-b flex justify-between items-center bg-slate-50 shrink-0">
            <div className="flex items-center gap-4">
              <button onClick={() => { setView('LIST'); onClearSelection?.(); }} className="p-2 hover:bg-slate-200 rounded-full transition text-slate-600"><ArrowLeft/></button>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{selectedClient.name}</h2>
                <p className="text-sm text-slate-500 font-mono">ID Cloud: {selectedClient.id}</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-slate-800 text-white rounded-lg font-bold text-xs flex items-center gap-2 hover:bg-black transition" onClick={() => window.print()}><Printer size={14}/> Imprimir Ficha</button>
          </div>
          <div className="p-8 flex-1 overflow-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto text-left">
              <div className="p-4 bg-slate-50 rounded-xl border">
                <span className="text-xs font-bold text-slate-400 uppercase block mb-1">NIF</span>
                <p className="text-lg font-bold text-slate-900">{selectedClient.vatNumber}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border">
                <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Telefone</span>
                <p className="text-lg font-bold text-slate-900">{selectedClient.phone || 'N/A'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border">
                <span className="text-xs font-bold text-slate-400 uppercase block mb-1">E-mail</span>
                <p className="text-lg font-bold text-slate-900">{selectedClient.email || 'N/A'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border">
                <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Localidade</span>
                <p className="text-lg font-bold text-slate-900">{selectedClient.city}</p>
              </div>
              <div className="col-span-2 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <span className="text-xs font-bold text-blue-500 uppercase block mb-1">Endereço</span>
                <p className="text-base text-blue-900 font-medium">{selectedClient.address || 'Não especificada'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientList;
