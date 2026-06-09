import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, ShieldCheck, Heart, LayoutDashboard, Target, ShoppingBag, 
  HelpCircle, MessageCircle, RefreshCw, Layers, Award, CheckCircle, ArrowRight
} from 'lucide-react';
import { JewelryConfig, FunnelStep, ActionPlan, SimulationEvent } from './types';
import JewelryCustomizer from './components/JewelryCustomizer';
import MetricDashboard from './components/MetricDashboard';
import ActionPlanUI from './components/ActionPlanUI';

const initialSteps: FunnelStep[] = [
  { id: 'design', name: 'Entrada / Configuração da Joia', description: 'Visitas gerais ao seletor de base tridimensional e estilo do metal.', baseCount: 10000, simulatedDropouts: 0, simulatedSuccesses: 0 },
  { id: 'engraving', name: 'Personalização & Gravação', description: 'Usuários interagindo com a gravação a laser e lapidação da pedra.', baseCount: 6800, simulatedDropouts: 0, simulatedSuccesses: 0 },
  { id: 'cart', name: 'Sacola de Compras', description: 'Itens adicionados com escolha de caixas ou ofertas em andamento.', baseCount: 4200, simulatedDropouts: 0, simulatedSuccesses: 0 },
  { id: 'checkout', name: 'Checkout Seguro', description: 'Início de pagamento, CPF de nota fiscal e endereço de entrega.', baseCount: 2100, simulatedDropouts: 0, simulatedSuccesses: 0 },
  { id: 'success', name: 'Pedido Concluído (Sucesso)', description: 'Transações confirmadas por PIX ou cartão de crédito totalizado.', baseCount: 520, simulatedDropouts: 0, simulatedSuccesses: 0 }
];

const initialPlans: ActionPlan[] = [
  {
    id: 'plan_exit_intent',
    title: 'Gatilho de Desconto de Retenção (Exit-Intent)',
    description: 'Apresenta um pop-up elegante com 10% OFF + estojo italiano gratuito se o usuário tentar sair da sacola de compras.',
    stage: 'cart',
    indicatorName: 'Taxa de Abandono da Sacola',
    indicatorUnit: '%',
    unprotectedValue: 58,
    protectedValue: 28,
    targetValue: 30,
    status: 'inactive', // Starts inactive so users can toggle and see impact!
    benefitDescription: 'Gera urgência oferecendo benefício de conveniência percebido.'
  },
  {
    id: 'plan_engraving_assistance',
    title: 'Assistente Ativo de Suporte (Concierge)',
    description: 'Dispara um assistente de vendas em tempo real sugerindo templates de gravação romântica caso o comprador hesite no preenchimento definitivo.',
    stage: 'engraving',
    indicatorName: 'Hesitação na Fase de Personalização',
    indicatorUnit: '%',
    unprotectedValue: 45,
    protectedValue: 22,
    targetValue: 25,
    status: 'inactive',
    benefitDescription: 'Preenche a barreira criativa de idealizar frases permanentes.'
  },
  {
    id: 'plan_trust_factors',
    title: 'Selos de Confiança & Garantias Zurich',
    description: 'Exibe crachás e certificados legíveis do GIA original, seguro contra roubo no trânsito e selos de ouro vitalício ao lado dos dados bancários.',
    stage: 'checkout',
    indicatorName: 'Conversão na Etapa de Faturamento',
    indicatorUnit: '%',
    unprotectedValue: 42,
    protectedValue: 80,
    targetValue: 85,
    status: 'inactive',
    benefitDescription: 'Fornece validação de peso para transações on-line de alto luxo.'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'store' | 'metrics' | 'plans'>('store');
  const [funnelSteps, setFunnelSteps] = useState<FunnelStep[]>(initialSteps);
  const [actionPlans, setActionPlans] = useState<ActionPlan[]>(initialPlans);
  const [simulationEvents, setSimulationEvents] = useState<SimulationEvent[]>([
    {
      id: 'init_event',
      timestamp: '17:36:15',
      type: 'progress',
      message: 'Sistema do Simulador Inicializado',
      details: 'Conexões estabelecidas com o seletor de joias fina. Baselines carregadas para 10.000 visitas prévias.'
    }
  ]);
  const [showSuccessModal, setShowSuccessModal] = useState<{ config: JewelryConfig; price: number } | null>(null);

  // Helper to push simulation log entries
  const addSimulationLog = (
    type: 'progress' | 'dropout' | 'recovery' | 'success' | 'action_trigger',
    message: string,
    details: string
  ) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('pt-BR');
    const newLog: SimulationEvent = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: timeStr,
      type,
      message,
      details
    };
    setSimulationEvents(prev => [newLog, ...prev]);
  };

  // Trigger metrics update when user completes checkout
  const handleSuccessResult = (config: JewelryConfig, finalPrice: number) => {
    setFunnelSteps(prev => prev.map(step => {
      if (step.id === 'success') {
        return { ...step, simulatedSuccesses: step.simulatedSuccesses + 1 };
      }
      return step;
    }));
    setShowSuccessModal({ config, price: finalPrice });
  };

  // Trigger metrics update when user abandons a stage
  const handleDropoutResult = (stage: 'design' | 'engraving' | 'cart' | 'checkout') => {
    setFunnelSteps(prev => prev.map(step => {
      if (step.id === stage) {
        return { ...step, simulatedDropouts: step.simulatedDropouts + 1 };
      }
      return step;
    }));
  };

  // Track customer progress through customization steps
  const handleProgressResult = (stage: 'design' | 'engraving' | 'cart' | 'checkout' | 'success') => {
    // We could capture general progressive metrics here if needed
  };

  // Switch status of an action plan
  const handleTogglePlan = (id: string) => {
    setActionPlans(prev => prev.map(plan => {
      if (plan.id === id) {
        const nextStatus = plan.status === 'active' ? 'inactive' : 'active';
        addSimulationLog(
          'action_trigger', 
          `Plano de Retenção "${plan.title}" ${nextStatus === 'active' ? 'LIGADO' : 'DESLIGADO'}`,
          `Configurações de indicadores associados foram atualizadas. Multiplicadores do funil recém-balanceados.`
        );
        return { ...plan, status: nextStatus };
      }
      return plan;
    }));
  };

  // Register a custom plan
  const handleCreatePlan = (plan: ActionPlan) => {
    setActionPlans(prev => [...prev, plan]);
  };

  const handleResetPlans = () => {
    setActionPlans(initialPlans);
    addSimulationLog('progress', 'Planos de Ação Restaurados', 'As táticas de engajamento retornaram para a calibração de fábrica.');
  };

  const handleResetSimulation = () => {
    setFunnelSteps(initialSteps);
    setSimulationEvents([
      {
        id: `reset_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('pt-BR'),
        type: 'progress',
        message: 'Métricas e Funil Limpados com Sucesso',
        details: 'Todos os contadores de comportamento simulado foram limpos. Mantendo baseline de tráfego.'
      }
    ]);
    addSimulationLog('progress', 'Relatório Limpo', 'Os contadores dinâmicos recomeçaram do zero.');
  };

  const getActiveProtectionPlans = () => actionPlans.filter(p => p.status === 'active');

  return (
    <div id="main-app" className="min-h-screen bg-[#F8F7F5] text-stone-800 pb-12 font-sans selection:bg-[#D4AF37]/30">
      {/* Luxury Styled Header - High Density Theme */}
      <header id="main-header" className="bg-[#141414] text-white border-b border-gray-800 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo Brand Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#D4AF37]/10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-inner">
              <Heart className="w-4.5 h-4.5" strokeWidth={2.5} />
            </div>
            <div>
              <h1 id="brand-title" className="font-serif text-lg font-bold tracking-widest text-[#D4AF37] italic">
                AURUM <span className="text-[9px] font-sans font-bold tracking-[0.2em] uppercase text-white block mt-0.5">Estúdio de Joias Sob Medida</span>
              </h1>
            </div>
          </div>

          {/* Tab Selection Controls */}
          <nav className="flex items-center bg-black/40 p-1 rounded border border-gray-800">
            <button
              id="tab-store"
              onClick={() => setActiveTab('store')}
              className={`px-3.5 py-1.5 rounded text-xs font-sans font-medium flex items-center gap-1.5 transition-all ${
                activeTab === 'store' 
                  ? 'bg-white/10 text-[#D4AF37] border-l-2 border-[#D4AF37] font-bold' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Simulador da Loja
            </button>
            <button
              id="tab-metrics"
              onClick={() => setActiveTab('metrics')}
              className={`px-3.5 py-1.5 rounded text-xs font-sans font-medium flex items-center gap-1.5 transition-all ${
                activeTab === 'metrics' 
                  ? 'bg-white/10 text-[#D4AF37] border-l-2 border-[#D4AF37] font-bold' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Análise de Funil & Métricas
            </button>
            <button
              id="tab-plans"
              onClick={() => setActiveTab('plans')}
              className={`px-3.5 py-1.5 rounded text-xs font-sans font-medium flex items-center gap-1.5 transition-all ${
                activeTab === 'plans' 
                  ? 'bg-white/10 text-[#D4AF37] border-l-2 border-[#D4AF37] font-bold' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              Plano de Ação (KPIs)
            </button>
          </nav>
        </div>
      </header>

      {/* Main Page Layout Wrapper */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Dynamic App Area */}
        <div id="content-view-port">
          {activeTab === 'store' && (
            <div id="store-view" className="space-y-5">
              {/* Introduction bar */}
              <div className="bg-white border border-gray-200 p-4 rounded shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-4 h-4 text-[#D4AF37] flex-shrink-0 animate-pulse" />
                  <p className="text-xs text-stone-600 font-sans">
                    Você está na <strong>Jornada do Cliente</strong>. Configure seu anel ou colar precioso. Ao simular desistências ou fechar compras, seus comandos alimentam os relatórios de conversão em tempo real.
                  </p>
                </div>
                <div className="text-[10px] uppercase tracking-wider font-sans font-bold bg-[#D4AF37]/10 text-[#a0801a] py-1 px-3 rounded border border-[#D4AF37]/20 whitespace-nowrap">
                  Frente de Loja Ativa
                </div>
              </div>

              <JewelryCustomizer 
                activePlans={actionPlans}
                onProgress={handleProgressResult}
                onDropout={handleDropoutResult}
                onSuccess={handleSuccessResult}
                simulationEvents={simulationEvents}
                addSimulationLog={addSimulationLog}
              />
            </div>
          )}

          {activeTab === 'metrics' && (
            <MetricDashboard 
              funnelSteps={funnelSteps}
              activePlans={actionPlans}
              simulationEvents={simulationEvents}
              onResetSimulation={handleResetSimulation}
            />
          )}

          {activeTab === 'plans' && (
            <ActionPlanUI 
              actionPlans={actionPlans}
              funnelSteps={funnelSteps}
              onTogglePlan={handleTogglePlan}
              onCreatePlan={handleCreatePlan}
              onResetPlans={handleResetPlans}
              addSimulationLog={addSimulationLog}
            />
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-stone-200/50 py-8 text-center text-xs text-stone-400 font-mono">
        <p>© 2026 Aura Estúdio de Joias Fina. Soluções Antidesistência integradas GIA.</p>
        <p className="mt-1 text-stone-300">Desenvolvido sob o método de Micro-Incentivo de Hesitação por IA.</p>
      </footer>

      {/* SUCCESS MODAL TRIGGERED UPON RETENTION OR SUCCESS */}
      <AnimatePresence>
        {showSuccessModal && (
          <div id="success-modal-backdrop" className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl border border-emerald-500 relative"
            >
              {/* Top border strip */}
              <div className="h-2 bg-emerald-600 absolute top-0 left-0 right-0 rounded-t-2xl"></div>

              <div className="text-center pt-2">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-650 flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                </div>

                <h2 id="success-modal-heading" className="font-serif text-2xl font-bold text-stone-900">Sua Joia sob Medida foi Encomendada!</h2>
                <p className="text-stone-500 text-xs mt-2 max-w-sm mx-auto">
                  A transação PIX foi validada de forma criptografada. Nosso mestre de ourivesaria iniciou o corte da gema {showSuccessModal.config.stone.toUpperCase()} na liga metálica escolhida.
                </p>

                {/* Receipt Details */}
                <div className="my-6 p-4 bg-stone-50 rounded-xl text-left border border-stone-100 text-xs font-mono space-y-1.5 ">
                  <div className="flex justify-between">
                    <span className="text-stone-400">Modelo:</span>
                    <span className="text-stone-800 font-bold">{showSuccessModal.config.type === 'ring' ? 'Anel Solitário Grabado' : 'Colar Personalizado'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Metal Base:</span>
                    <span className="text-stone-800 uppercase">{showSuccessModal.config.metal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Gema Selecionada:</span>
                    <span className="text-stone-800 uppercase">{showSuccessModal.config.stone} ({showSuccessModal.config.stoneCut})</span>
                  </div>
                  {showSuccessModal.config.engraving && (
                    <div className="flex justify-between">
                      <span className="text-stone-400">Mensagem:</span>
                      <span className="text-emerald-700 font-bold">"{showSuccessModal.config.engraving.toUpperCase()}"</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-stone-400">Faturamento Final:</span>
                    <span className="text-stone-900 font-bold text-sm">R$ {showSuccessModal.price.toLocaleString('pt-BR')}</span>
                  </div>
                </div>

                {/* Quick tab switcher call to action */}
                <div className="flex flex-col gap-2">
                  <button
                    id="modal-to-metrics"
                    onClick={() => {
                      setShowSuccessModal(null);
                      setActiveTab('metrics');
                    }}
                    className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-serif font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    Ir para Análise de Funil e Ver Indicadores de Sucesso
                    <ArrowRight className="w-4 h-4 text-amber-500" />
                  </button>
                  <button
                    id="modal-to-store"
                    onClick={() => {
                      setShowSuccessModal(null);
                    }}
                    className="w-full py-2 bg-stone-100 text-stone-500 hover:bg-stone-200 text-xs rounded-xl font-medium transition-all"
                  >
                    Iniciar Outro Design
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
