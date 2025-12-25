
import React, { useState } from 'react';
import { TaxDocument } from '../types';
import { generateId, formatDate, formatCurrency } from '../utils';
import { ShieldCheck, Plus, Search, FileText, Upload, Edit2, X, Save, Trash2, Printer } from 'lucide-react';

const TaxDocuments: React.FC = () => {
    const [docs, setDocs] = useState<TaxDocument[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingDoc, setEditingDoc] = useState<TaxDocument | null>(null);

    const [formData, setFormData] = useState<Partial<TaxDocument>>({
        taxType: 'Iva',
        date: new Date().toISOString().split('T')[0],
        amountPaid: 0,
        observations: ''
    });

    const filteredDocs = docs.filter(d => 
        d.taxName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.taxType.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSave = () => {
        if (!formData.taxName || !formData.amountPaid) return alert("Preencha o nome do imposto e valor pago.");

        if (editingDoc) {
            setDocs(docs.map(d => d.id === editingDoc.id ? { ...editingDoc, ...formData } as TaxDocument : d));
        } else {
            const newDoc: TaxDocument = {
                id: generateId(),
                date: formData.date!,
                taxName: formData.taxName!,
                taxType: formData.taxType as any,
                amountPaid: Number(formData.amountPaid),
                observations: formData.observations || '',
                documentUrl: formData.documentUrl,
                createdAt: new Date().toISOString()
            };
            setDocs([newDoc, ...docs]);
        }
        setShowForm(false);
        setEditingDoc(null);
        setFormData({ taxType: 'Iva', date: new Date().toISOString().split('T')[0], amountPaid: 0, observations: '' });
    };

    const handleEdit = (doc: TaxDocument) => {
        setEditingDoc(doc);
        setFormData(doc);
        setShowForm(true);
    };

    const handleDelete = (id: string) => {
        if (confirm("Deseja eliminar este registo?")) {
            setDocs(docs.filter(d => d.id !== id));
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in pb-20">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                        <ShieldCheck className="text-blue-600" size={32}/> Documentos de Impostos
                    </h1>
                    <p className="text-sm text-slate-500 font-medium uppercase tracking-widest mt-1">Gestão de comprovativos fiscais AGT</p>
                </div>
                <button onClick={() => { setEditingDoc(null); setFormData({taxType: 'Iva', date: new Date().toISOString().split('T')[0]}); setShowForm(true); }} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-200">
                    <Plus size={20}/> Registar doc imposto
                </button>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
                <Search className="text-slate-400" size={20}/>
                <input className="flex-1 outline-none text-sm font-medium" placeholder="Pesquisar por imposto ou tipo..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}/>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-800 text-white font-bold uppercase text-[10px] tracking-wider">
                        <tr>
                            <th className="p-4">Data Pagamento</th>
                            <th className="p-4">Designação</th>
                            <th className="p-4">Tipo</th>
                            <th className="p-4 text-right">Valor Pago</th>
                            <th className="p-4 text-center">Documento</th>
                            <th className="p-4 text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                        {filteredDocs.map(doc => (
                            <tr key={doc.id} className="hover:bg-blue-50/50 transition-colors">
                                <td className="p-4 font-medium">{formatDate(doc.date)}</td>
                                <td className="p-4 font-bold text-slate-800">{doc.taxName}</td>
                                <td className="p-4">
                                    <span className="bg-slate-100 px-2 py-1 rounded-lg text-[10px] font-black uppercase text-slate-500 border">{doc.taxType}</span>
                                </td>
                                <td className="p-4 text-right font-black text-blue-600">{formatCurrency(doc.amountPaid)}</td>
                                <td className="p-4 text-center">
                                    {doc.documentUrl ? <FileText className="mx-auto text-green-500" size={18}/> : <span className="text-slate-300">-</span>}
                                </td>
                                <td className="p-4 text-center">
                                    <div className="flex justify-center gap-2">
                                        <button onClick={() => handleEdit(doc)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"><Edit2 size={16}/></button>
                                        <button onClick={() => handleDelete(doc.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"><Trash2 size={16}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredDocs.length === 0 && (
                            <tr><td colSpan={6} className="p-12 text-center text-slate-400 italic font-medium bg-slate-50/50">Nenhum documento registado.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 border-4 border-slate-800">
                        <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
                            <h3 className="font-black text-xl flex items-center gap-3 uppercase tracking-tighter">
                                <ShieldCheck className="text-blue-400"/> {editingDoc ? 'Editar Guia de Imposto' : 'Registar Guia de Imposto'}
                            </h3>
                            <button onClick={() => setShowForm(false)} className="hover:bg-red-600 p-2 rounded-full transition-all"><X size={24}/></button>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Data de Pagamento</label>
                                <input type="date" className="w-full p-3 border-2 border-slate-100 bg-slate-50 rounded-xl font-bold focus:border-blue-500 outline-none" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}/>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Tipo de Imposto</label>
                                <select className="w-full p-3 border-2 border-slate-100 bg-slate-50 rounded-xl font-bold focus:border-blue-500 outline-none" value={formData.taxType} onChange={e => setFormData({...formData, taxType: e.target.value as any})}>
                                    <option value="IVA">Iva</option>
                                    <option value="Imposto de Selo">Imposto de Selo</option>
                                    <option value="Imposto Industrial">Imposto Industrial</option>
                                    <option value="INSS">INSS</option>
                                    <option value="IRT">IRT</option>
                                    <option value="IVM">IVM</option>
                                </select>
                            </div>
                            <div className="col-span-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Nome / Designação da Guia</label>
                                <input className="w-full p-3 border-2 border-slate-100 bg-slate-50 rounded-xl font-bold focus:border-blue-500 outline-none" placeholder="Ex: Pagamento IVA Jan/2025" value={formData.taxName || ''} onChange={e => setFormData({...formData, taxName: e.target.value})}/>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Valor Pago (Kz)</label>
                                <input type="number" className="w-full p-3 border-2 border-slate-100 bg-slate-50 rounded-xl font-black text-blue-700 text-lg focus:border-blue-500 outline-none" value={formData.amountPaid || ''} onChange={e => setFormData({...formData, amountPaid: Number(e.target.value)})}/>
                            </div>
                            <div className="flex items-end">
                                <button className="w-full p-3 bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-bold flex items-center justify-center gap-2 hover:bg-white hover:border-blue-400 hover:text-blue-600 transition-all">
                                    <Upload size={18}/> {formData.documentUrl ? 'Alterar Documento' : 'Upload doc'}
                                </button>
                            </div>
                            <div className="col-span-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block