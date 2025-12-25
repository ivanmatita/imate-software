
import React, { useEffect, useState } from 'react';
/* 
 * Fix: Alias PieChart from recharts as RePieChart to avoid conflict with lucide-react PieChart 
 * and resolve "Cannot find name 'RePieChart'" error.
 */
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, PieChart as RePieChart, Pie, Cell 
} from 'recharts';
import { Invoice, InvoiceStatus } from '../types';
import { formatCurrency } from '../utils';
/* 
 * Fix: Added DollarSign and PieChart to lucide-react imports to resolve "Cannot find name 'DollarSign'" 
 * and enable the use of the PieChart icon in the dashboard section.
 */
import { 
  TrendingUp, AlertCircle, CheckCircle, Clock, Sparkles, Search, Globe, 
  ShieldCheck, Briefcase, BookOpen, Landmark, Layout, ShoppingCart, 
  HeartHandshake, Shield, Activity, DollarSign, PieChart 
} from 'lucide-react';
import { analyzeFinancialHealth } from '../services/geminiService';

interface DashboardProps {
  invoices: Invoice[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const Dashboard: React.FC<DashboardProps> = ({ invoices }) => {
  const [aiInsights, setAiInsights] = useState<string>("A analisar dados...");

  const getAmountInAoa = (inv: Invoice) => {
      return inv.currency === 'AOA' ? inv.total : (inv.contraValue || inv.total);
  };

  const totalRevenue = invoices
    .filter(i => i.status === InvoiceStatus.PAID)
    .reduce((acc, curr) => acc + getAmountInAoa(curr), 0);

  const pendingAmount = invoices
    .filter(i => i.status === InvoiceStatus.PENDING)
    .reduce((acc, curr) => acc + getAmountInAoa(curr), 0);

  const overdueAmount = invoices
    .filter(i => i.status === InvoiceStatus.OVERDUE)
    .reduce((acc, curr) => acc + getAmountInAoa(curr), 0);

  const dataByStatus = [
    { name: 'Pago', value: invoices.filter(i => i.status === InvoiceStatus.PAID).length },
    { name: 'Pendente', value: invoices.filter(i => i.status === InvoiceStatus.PENDING).length },
    { name: 'Vencido', value: invoices.filter(i => i.status === InvoiceStatus.OVERDUE).length },
    { name: 'Rascunho', value: invoices.filter(i => i.status === InvoiceStatus.DRAFT).length },
  ];

  const monthlyData = [
    { name: 'Jan', amount: 4000 },
    { name: 'Fev', amount: 3000 },
    { name: 'Mar', amount: 2000 },
    { name: 'Abr', amount: 2780 },
    { name: 'Mai', amount: 1890 },
    { name: 'Jun', amount: 2390 },
    { name: 'Jul', amount: 3490 },
  ];

  useEffect(() => {
    const fetchInsights = async () => {
        const summary = `Total Pago: ${formatCurrency(totalRevenue)}, Pendente: ${formatCurrency(pendingAmount)}, Vencido: ${formatCurrency(overdueAmount)}. Número total de faturas: ${invoices.length}`;
        const insights = await analyzeFinancialHealth(summary);
        if (insights) setAiInsights(insights);
    };
    fetchInsights();
  }, [invoices.length, overdueAmount, pendingAmount, totalRevenue]);

  const StatCard = ({ title, value, icon: Icon, color, subtext }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between h-full hover:shadow-lg transition-all transform hover:-translate-y-1">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-black text-slate-800">{value}</h3>
        {subtext && <p className={`text-[10px] font-bold mt-2 uppercase ${color.text}`}>{subtext}</p>}
      </div>
      <div className={`p-4 rounded-2xl ${color.bg} shadow-sm`}>
        <Icon className={color.icon} size={24} />
      </div>
    </div>
  );

  const usefulLinks = [
    { 
        label: "Consultar NIF", 
        url: "https://portaldocontribuinte.minfin.gov.ao/consultar-nif-do-contribuinte", 
        icon: Search, 
        color: "bg-blue-600",
        tooltip: "Verifique a validade e dados de NIF de clientes e fornecedores diretamente na base da AGT."
    },
    { 
        label: "Portal Contribuinte", 
        url: "https://portaldocontribuinte.minfin.gov.ao/", 
        icon: Landmark, 
        color: "bg-indigo-600",
        tooltip: "Acesso direto ao portal oficial da AGT para submissão de declarações e consulta fiscal."
    },
    { 
        label: "Portal INSS", 
        url: "https://virtual.inss.gov.ao/", 
        icon: ShieldCheck, 
        color: "bg-emerald-600",
        tooltip: "Gestão de Segurança Social, folhas de remuneração e situação contributiva da empresa."
    },
    { 
        label: "Portal RENT", 
        url: "https://www.inefop.gov.ao/auth/home", 
        icon: Briefcase, 
        color: "bg-amber-600",
        tooltip: "Registo Nacional de Entidades Formadoras e acompanhamento de políticas de emprego."
    },
    { 
        label: "Legislação Fiscal", 
        url: "#", 
        icon: BookOpen, 
        color: "bg-slate-700",
        tooltip: "Consulta de códigos de IVA, Imposto Industrial, IRT e Selo atualizados (Legislação Angolana)."
    },
  ];

  const showcaseSections = [
    { title: "Gestão Empresarial", subtitle: "Controle Total", image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800", icon: Activity },
    { title: "Software POS", subtitle: "Vendas Ágeis", image: "https://images.unsplash.com/photo-1556742044-3c52d6e88c62?auto=format&fit=crop&q=80&w=800", icon: ShoppingCart },
    { title: "Finanças & Caixa", subtitle: "Fluxo Seguro", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=800", icon: DollarSign },
    { title: "Satisfação Cliente", subtitle: "Fidelização", image: "https://images.unsplash.com/photo-1521791136064-7986c2959443?auto=format&fit=crop&q=80&w=800", icon: HeartHandshake },
    { title: "Confiança IMATEC", subtitle: "Parceria Sólida", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800", icon: Shield },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 max-w-[1600px] mx-auto">
      
      {/* Horizontal Toolbar Section */}
      <div className="flex flex-wrap gap-4 mb-2 print:hidden justify-center md:justify-start">
          {usefulLinks.map((link, idx) => (
              <a 
                key={idx} 
                href={link.url} 
                target="_blank" 
                rel="noopener noreferrer"
                title={link.tooltip}
                className="group relative flex items-center gap-3 px-6 py-3 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-400 hover:scale-105 transition-all duration-300"
              >
                  <div className={`p-2.5 ${link.color} text-white rounded-xl shadow-lg transition-transform group-hover:rotate-12`}>
                      <link.icon size={20} />
                  </div>
                  <span className="text-[11px] font-black text-slate-800 uppercase tracking-widest">{link.label}</span>
                  
                  {/* Custom Tooltip on Hover */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-72 p-4 bg-slate-900 text-white text-[11px] font-medium leading-relaxed rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 shadow-2xl pointer-events-none border border-slate-700">
                      <div className="flex items-center gap-2 mb-2 border-b border-white/10 pb-1">
                          <link.icon size={14} className="text-blue-400"/>
                          <span className="font-black uppercase tracking-tighter">{link.label}</span>
                      </div>
                      {link.tooltip}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900"></div>
                  </div>
              </a>
          ))}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Painel de Bordo</h1>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-[2px] mt-1">Resumo comercial e financeiro em tempo real</p>
        </div>
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 border border-blue-700 p-5 rounded-2xl flex items-start gap-4 max-w-xl shadow-xl transform hover:scale-105 transition-all group">
            <div className="bg-white/10 p-2 rounded-xl group-hover:rotate-12 transition-transform">
                <Sparkles className="text-blue-300 flex-shrink-0" size={24} />
            </div>
            <div>
                <h4 className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-1">Inteligência Artificial (Insights)</h4>
                <p className="text-sm text-white leading-relaxed font-medium">{aiInsights}</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Receita Bruta Paga" value={formatCurrency(totalRevenue)} icon={CheckCircle} color={{ bg: 'bg-emerald-50', icon: 'text-emerald-600', text: 'text-emerald-600' }} subtext="+12% em relação ao mês anterior" />
        <StatCard title="Total Pendente" value={formatCurrency(pendingAmount)} icon={Clock} color={{ bg: 'bg-blue-50', icon: 'text-blue-600', text: 'text-blue-600' }} subtext="Vendas a aguardar liquidação oficial" />
        <StatCard title="Crédito Malparado" value={formatCurrency(overdueAmount)} icon={AlertCircle} color={{ bg: 'bg-red-50', icon: 'text-red-600', text: 'text-red-600' }} subtext="Dívidas de clientes em atraso" />
      </div>

      {/* NEW: PROFESSIONAL IMAGE SHOWCASE SECTION */}
      <section className="space-y-6">
          <div className="text-center space-y-2 mb-8">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter flex items-center justify-center gap-3">
                  <Layout className="text-blue-600"/> Ecossistema de Gestão IMATEC
              </h2>
              <div className="w-20 h-1 bg-blue-600 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {showcaseSections.map((item, idx) => (
                  <div key={idx} className="group relative bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 border border-slate-200 h-80 flex flex-col">
                      <div className="h-2/3 w-full overflow-hidden relative">
                          <img 
                            src={item.image} 
                            alt={item.title} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                          <div className="absolute bottom-4 left-4">
                              <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg transform -rotate-6 group-hover:rotate-0 transition-transform">
                                  <item.icon size={20}/>
                              </div>
                          </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-center text-center bg-white">
                          <h4 className="font-black text-slate-800 text-sm uppercase leading-tight tracking-tight">{item.title}</h4>
                          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1 opacity-70">{item.subtitle}</p>
                      </div>
                      
                      {/* Hover Overlay Text */}
                      <div className="absolute inset-0 bg-blue-900/90 flex flex-col items-center justify-center p-6 text-white text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                          <item.icon size={48} className="mb-4 text-blue-400"/>
                          <h3 className="font-black text-lg uppercase tracking-tighter mb-2">{item.title}</h3>
                          <p className="text-[11px] font-bold leading-relaxed opacity-80 uppercase tracking-wide">
                              Módulo certificado e integrado ao fluxo de faturação AGT.
                          </p>
                      </div>
                  </div>
              ))}
          </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <h3 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-tighter flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600"/> Tendência Mensal de Volume
          </h3>
          <div className="w-full h-80 min-h-[320px] relative">
            <ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={0}>
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <h3 className="text-xl font-black text-slate-800 mb-8 uppercase tracking-tighter flex items-center gap-2">
            <PieChart size={20} className="text-indigo-600"/> Distribuição de Estado Documental
          </h3>
          <div className="w-full h-80 min-h-[320px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={0}>
              <RePieChart>
                <Pie data={dataByStatus} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={8} dataKey="value" stroke="none">
                  {dataByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
