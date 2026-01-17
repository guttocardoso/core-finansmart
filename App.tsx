
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Trash2, LayoutDashboard, History, Sparkles,
  ChevronLeft, ChevronRight, CreditCard, TrendingDown, TrendingUp,
  PiggyBank, X, Settings, LogOut, Lock, User as UserIcon, Mail
} from 'lucide-react';
import { TransactionType, PaymentMethod, User, Transaction } from './types';
import { CATEGORIES as DEFAULT_CATEGORIES, MONTHS } from './constants';
import { getFinancialAdvice } from './services/geminiService';

const storage = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem('db_users') || '[]'),
  setUsers: (users: User[]) => localStorage.setItem('db_users', JSON.stringify(users)),
  getTransactions: (): Transaction[] => JSON.parse(localStorage.getItem('db_transactions') || '[]'),
  setTransactions: (data: Transaction[]) => localStorage.setItem('db_transactions', JSON.stringify(data)),
  getCategories: () => JSON.parse(localStorage.getItem('db_categories') || '{}'),
  setCategories: (data: any) => localStorage.setItem('db_categories', JSON.stringify(data)),
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('session_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  const handleLogout = () => {
    localStorage.removeItem('session_user');
    setUser(null);
  };

  if (!user) {
    return <AuthScreen setView={setAuthView} view={authView} setUser={setUser} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
};

const AuthScreen = ({ view, setView, setUser }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const users = storage.getUsers();

    if (view === 'login') {
      const found = users.find(u => u.email === email && u.password === password);
      if (found) {
        localStorage.setItem('session_user', JSON.stringify(found));
        setUser(found);
      } else {
        setError('E-mail ou senha incorretos.');
      }
    } else {
      if (users.find(u => u.email === email)) {
        setError('E-mail já cadastrado.');
        return;
      }
      const newUser: User = { id: crypto.randomUUID(), name, email, password };
      storage.setUsers([...users, newUser]);
      setView('login');
      alert('Cadastro realizado! Faça login agora.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-indigo-800 p-4">
      <div className="bg-white/95 backdrop-blur-xl p-8 rounded-[3rem] shadow-2xl w-full max-w-md border border-white/20">
        <div className="text-center mb-10">
          <div className="bg-indigo-600 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <LayoutDashboard className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tighter mb-2">Core FinanSmart</h1>
          <p className="text-slate-500 font-medium">Gestão inteligente para sua prosperidade.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {view === 'register' && (
            <div className="relative">
              <UserIcon className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
              <input type="text" placeholder="Nome Completo" required className="w-full bg-slate-100 border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
            <input type="email" placeholder="E-mail" required className="w-full bg-slate-100 border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
            <input type="password" placeholder="Senha" required className="w-full bg-slate-100 border-none rounded-2xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-rose-500 text-xs font-black text-center">{error}</p>}
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl transition-all shadow-xl active:scale-95 uppercase tracking-widest text-xs mt-4">
            {view === 'login' ? 'Acessar Core' : 'Criar Conta'}
          </button>
        </form>
        <div className="mt-8 text-center">
          <button onClick={() => setView(view === 'login' ? 'register' : 'login')} className="text-sm font-bold text-indigo-600">
            {view === 'login' ? 'Novo por aqui? Registre-se' : 'Já é membro? Entre'}
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ user, onLogout }: { user: User, onLogout: () => void }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => storage.getTransactions());
  const [categories, setCategories] = useState<any>(() => {
    const saved = storage.getCategories();
    return saved[user.id] || DEFAULT_CATEGORIES;
  });

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [aiAdvice, setAiAdvice] = useState('');
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  
  const [formData, setFormData] = useState({
    type: TransactionType.EXPENSE,
    category: '', 
    amount: '0,00',
    date: new Date().toISOString().split('T')[0],
    description: '',
    paymentMethod: PaymentMethod.CASH_DEBIT
  });

  useEffect(() => storage.setTransactions(transactions), [transactions]);
  useEffect(() => {
    const allCats = storage.getCategories();
    allCats[user.id] = categories;
    storage.setCategories(allCats);
  }, [categories, user.id]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      return t.userId === user.id && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear, user.id]);

  const summary = useMemo(() => filteredTransactions.reduce((acc, t) => {
    if (t.type === TransactionType.REVENUE) acc.totalRevenue += t.amount;
    if (t.type === TransactionType.EXPENSE) acc.totalExpenses += t.amount;
    if (t.type === TransactionType.INVESTMENT) acc.totalInvestments += t.amount;
    acc.balance = acc.totalRevenue - acc.totalExpenses - acc.totalInvestments;
    return acc;
  }, { totalRevenue: 0, totalExpenses: 0, totalInvestments: 0, creditCardTotal: 0, balance: 0 }), [filteredTransactions]);

  const formatCurrencyBRL = (value: string) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) return "0,00";
    return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseFloat(clean) / 100);
  };

  const openForm = (type: TransactionType) => {
    const available = categories[type] || [];
    setFormData({ ...formData, type, category: available[0] || '', amount: '0,00', description: '', paymentMethod: PaymentMethod.CASH_DEBIT });
    setIsFormOpen(true);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount.replace(/\./g, "").replace(",", ".")) || 0;
    if (amount <= 0 || !formData.description) return;
    const newT: Transaction = { id: crypto.randomUUID(), userId: user.id, type: formData.type, category: formData.category, amount, date: formData.date, description: formData.description, paymentMethod: formData.paymentMethod };
    setTransactions([...transactions, newT]);
    setIsFormOpen(false);
  };

  const changeMonth = (off: number) => {
    let m = currentMonth + off;
    let y = currentYear;
    if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
    setCurrentMonth(m); setCurrentYear(y); setAiAdvice('');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 h-20 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none">Core FinanSmart</h1>
            <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">Painel Executivo</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 bg-slate-100 p-1.5 rounded-2xl px-4">
             <button onClick={() => changeMonth(-1)} className="p-1 hover:text-indigo-600 transition-colors"><ChevronLeft className="w-5 h-5"/></button>
             <span className="text-xs font-black uppercase text-slate-600 min-w-[120px] text-center">{MONTHS[currentMonth]} {currentYear}</span>
             <button onClick={() => changeMonth(1)} className="p-1 hover:text-indigo-600 transition-colors"><ChevronRight className="w-5 h-5"/></button>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <button onClick={onLogout} className="p-3 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-100 transition-all"><LogOut className="w-5 h-5" /></button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <QuickBtn onClick={() => openForm(TransactionType.REVENUE)} color="bg-emerald-600" icon={<TrendingUp/>} label="Receita" />
          <QuickBtn onClick={() => openForm(TransactionType.EXPENSE)} color="bg-rose-600" icon={<TrendingDown/>} label="Despesa" />
          <QuickBtn onClick={() => openForm(TransactionType.INVESTMENT)} color="bg-indigo-600" icon={<PiggyBank/>} label="Investimento" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card title="Ganhos" amount={summary.totalRevenue} color="text-emerald-600" />
          <Card title="Gastos" amount={summary.totalExpenses} color="text-rose-600" />
          <Card title="Investido" amount={summary.totalInvestments} color="text-indigo-600" />
          <Card title="Saldo Core" amount={summary.balance} color={summary.balance >= 0 ? "text-indigo-800" : "text-rose-600"} highlight />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
             <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Fluxo Mensal</h2>
                <button onClick={() => setIsCategoryManagerOpen(true)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"><Settings className="w-5 h-5" /></button>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <tbody className="divide-y divide-slate-50">
                    {filteredTransactions.length === 0 ? (
                      <tr><td className="p-24 text-center text-slate-400 italic">Nenhuma movimentação neste período.</td></tr>
                    ) : (
                      filteredTransactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(t => (
                        <tr key={t.id} className="hover:bg-slate-50 transition-all">
                          <td className="px-8 py-5 flex items-center gap-5">
                             <div className={`p-4 rounded-2xl ${t.type === TransactionType.REVENUE ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                {t.type === TransactionType.REVENUE ? <TrendingUp/> : <TrendingDown/>}
                             </div>
                             <div>
                                <p className="font-bold text-slate-800 text-sm leading-none mb-1">{t.description}</p>
                                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{t.category} • {new Date(t.date).toLocaleDateString('pt-BR')}</p>
                             </div>
                          </td>
                          <td className={`px-8 py-5 text-right font-black text-lg ${t.type === TransactionType.REVENUE ? 'text-emerald-600' : 'text-slate-800'}`}>
                            {t.type === TransactionType.REVENUE ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="px-8 py-5 text-right w-10">
                            <button onClick={() => setTransactions(transactions.filter(x => x.id !== t.id))} className="text-slate-200 hover:text-rose-500 transition-colors"><Trash2 className="w-4 h-4"/></button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
             </div>
          </div>

          <div className="bg-indigo-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl border border-white/5">
            <Sparkles className="absolute -right-4 -top-4 w-24 h-24 opacity-10" />
            <h3 className="font-black text-xl mb-6 flex items-center gap-3"><Sparkles className="text-indigo-300"/> Core IA Advisor</h3>
            <div className="text-xs text-indigo-100 leading-relaxed mb-8 custom-scrollbar max-h-48 overflow-y-auto">
              {aiAdvice || "Analise sua saúde financeira com inteligência artificial de ponta."}
            </div>
            <button 
              onClick={async () => { setIsLoadingAdvice(true); setAiAdvice(await getFinancialAdvice(summary, filteredTransactions, MONTHS[currentMonth])); setIsLoadingAdvice(false); }} 
              disabled={isLoadingAdvice || filteredTransactions.length === 0}
              className="w-full bg-white text-indigo-900 font-black py-5 rounded-2xl text-[10px] uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50"
            >
              {isLoadingAdvice ? "Processando Insights..." : "Gerar Análise IA"}
            </button>
          </div>
        </div>
      </main>

      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-lg z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md p-10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-slate-800">Novo Registro</h2>
              <button onClick={() => setIsFormOpen(false)}><X className="text-slate-400"/></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-1">Categoria</label>
                  <select className="w-full bg-slate-100 rounded-2xl px-5 py-4 text-sm font-bold border-none outline-none focus:ring-2 focus:ring-indigo-500" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    {categories[formData.type].map((c: string) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-1">Valor (R$)</label>
                  <input type="text" required className="w-full bg-slate-100 rounded-2xl px-5 py-4 text-sm font-bold border-none outline-none focus:ring-2 focus:ring-indigo-500" value={formData.amount} onChange={e => setFormData({...formData, amount: formatCurrencyBRL(e.target.value)})}/>
                </div>
              </div>
              <input type="text" placeholder="Descrição" required className="w-full bg-slate-100 rounded-2xl px-5 py-4 text-sm font-bold border-none outline-none focus:ring-2 focus:ring-indigo-500" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}/>
              <input type="date" required className="w-full bg-slate-100 rounded-2xl px-5 py-4 text-sm font-bold border-none outline-none focus:ring-2 focus:ring-indigo-500" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}/>
              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl text-[10px] uppercase tracking-widest shadow-xl active:scale-95 mt-4">Salvar Registro</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const QuickBtn = ({ onClick, color, icon, label }: any) => (
  <button onClick={onClick} className={`${color} text-white p-7 rounded-[2.5rem] flex items-center justify-center gap-4 shadow-xl hover:-translate-y-1 transition-all active:scale-95`}>
    <div className="bg-white/20 p-3 rounded-2xl">{icon}</div>
    <div className="text-left font-black tracking-tight uppercase text-sm">{label}</div>
  </button>
);

const Card = ({ title, amount, color, highlight }: any) => (
  <div className={`p-8 rounded-[2.5rem] border-2 transition-all ${highlight ? 'bg-white border-indigo-600 shadow-xl' : 'bg-white border-slate-100 shadow-sm'}`}>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 leading-none">{title}</p>
    <p className={`text-2xl font-black ${color} tracking-tight`}>R$ {amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
  </div>
);

export default App;
