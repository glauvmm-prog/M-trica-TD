import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Check, ShoppingBag, ArrowRight, ShieldCheck, 
  HelpCircle, MessageCircle, RefreshCw, LogOut, Ticket, Award, Gem, Lock
} from 'lucide-react';
import { JewelryConfig, MetalType, StoneType, StoneCut, JewelryType, ActionPlan, SimulationEvent } from '../types';

interface JewelryCustomizerProps {
  activePlans: ActionPlan[];
  onProgress: (stage: 'design' | 'engraving' | 'cart' | 'checkout' | 'success') => void;
  onDropout: (stage: 'design' | 'engraving' | 'cart' | 'checkout') => void;
  onSuccess: (config: JewelryConfig, finalPrice: number) => void;
  simulationEvents: SimulationEvent[];
  addSimulationLog: (type: 'progress' | 'dropout' | 'recovery' | 'success' | 'action_trigger', message: string, details: string) => void;
}

export default function JewelryCustomizer({
  activePlans,
  onProgress,
  onDropout,
  onSuccess,
  simulationEvents,
  addSimulationLog
}: JewelryCustomizerProps) {
  // Config state
  const [config, setConfig] = useState<JewelryConfig>({
    type: 'ring',
    metal: 'gold',
    stone: 'diamond',
    stoneCut: 'brilliant',
    engraving: '',
    size: 14,
    boxPremium: false
  });

  const [currentStep, setCurrentStep] = useState<number>(1); // 1: Metal/Base, 2: Gema/Gravura, 3: Sacola, 4: Finalização
  const [dropoutTriggered, setDropoutTriggered] = useState<string | null>(null);
  const [showExitPopup, setShowExitPopup] = useState<boolean>(false);
  const [couponApplied, setCouponApplied] = useState<boolean>(false);
  const [showConcierge, setShowConcierge] = useState<boolean>(false);

  // Prices
  const basePrice = config.type === 'ring' ? 2400 : 3100;
  const metalPriceAdd = {
    'gold': 600,
    'white-gold': 750,
    'rose-gold': 650,
    'platinum': 1100
  }[config.metal];

  const stonePriceAdd = {
    'diamond': 1500,
    'emerald': 1300,
    'ruby': 1200,
    'sapphire': 1100,
    'rose-quartz': 250
  }[config.stone];

  const boxAdd = config.boxPremium ? 150 : 0;
  const subtotal = basePrice + metalPriceAdd + stonePriceAdd + boxAdd;
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discount;

  // Metal color values for SVG rendering
  const metalGradients: Record<MetalType, { start: string; mid: string; end: string }> = {
    'gold': { start: '#FFE07D', mid: '#D4AF37', end: '#AA7C11' },
    'white-gold': { start: '#E5E7EB', mid: '#9CA3AF', end: '#4B5563' },
    'rose-gold': { start: '#FFC5A3', mid: '#E09C76', end: '#AD613B' },
    'platinum': { start: '#F3F4F6', mid: '#D1D5DB', end: '#6B7280' }
  };

  // Stone color values
  const stoneColors: Record<StoneType, { primary: string; light: string; deep: string; glow: string }> = {
    'diamond': { primary: '#93C5FD', light: '#E0F2FE', deep: '#2563EB', glow: '#60A5FA' },
    'emerald': { primary: '#34D399', light: '#D1FAE5', deep: '#047857', glow: '#10B981' },
    'ruby': { primary: '#F87171', light: '#FEE2E2', deep: '#B91C1C', glow: '#EF4444' },
    'sapphire': { primary: '#60A5FA', light: '#DBEAFE', deep: '#1D4ED8', glow: '#3B82F6' },
    'rose-quartz': { start: '#FBCFE8', primary: '#F9A8D4', light: '#FDF2F8', deep: '#BE185D', glow: '#EC4899' } as any
  };

  // Check if specific protection plans are active
  const isExitIntentPlanActive = activePlans.some(p => p.id === 'plan_exit_intent' && p.status === 'active');
  const isEngravingAssistanceActive = activePlans.some(p => p.id === 'plan_engraving_assistance' && p.status === 'active');
  const isTransparentTrustActive = activePlans.some(p => p.id === 'plan_trust_factors' && p.status === 'active');

  // Trigger concierge message in Step 2 if user lingers
  useEffect(() => {
    if (currentStep === 2 && isEngravingAssistanceActive) {
      const timer = setTimeout(() => {
        setShowConcierge(true);
        addSimulationLog('action_trigger', 'Concierge de Vendas Ativado', 'O cliente hesitou na gravação, acionando o suporte proativo instalado.');
      }, 4000);
      return () => clearTimeout(timer);
    } else {
      setShowConcierge(false);
    }
  }, [currentStep, isEngravingAssistanceActive]);

  // Translate step number to analytics stage
  const getStageFromStep = (step: number): 'design' | 'engraving' | 'cart' | 'checkout' => {
    switch (step) {
      case 1: return 'design';
      case 2: return 'engraving';
      case 3: return 'cart';
      default: return 'checkout';
    }
  };

  const handleNextStep = () => {
    const next = currentStep + 1;
    const currentStage = getStageFromStep(currentStep);
    
    addSimulationLog('progress', `Cliente avançou na jornada`, `Sessão avançou com sucesso do passo ${currentStep} para o passo ${next}.`);
    onProgress(getStageFromStep(currentStep));
    setCurrentStep(next);

    if (next === 5) {
      addSimulationLog('success', `Venda Concluída!`, `Pedido de joia personalizada gerado por R$ ${total.toLocaleString('pt-BR')}.`);
      onSuccess(config, total);
    }
  };

  const simulateAbandonment = () => {
    const stage = getStageFromStep(currentStep);
    
    // If exit intent plan is active and we are in Cart or engraving, give them the retention banner first!
    if (isExitIntentPlanActive && (stage === 'cart' || stage === 'checkout') && !showExitPopup && !couponApplied) {
      setShowExitPopup(true);
      addSimulationLog('action_trigger', 'Alerta de Retenção Disparado (Exit Intent)', 'O cliente ameaçou deixar a página no carrinho de alto valor. Cupom exclusivo apresentado.');
      return;
    }

    // Otherwise, simulate real dropout
    onDropout(stage);
    addSimulationLog('dropout', `Desistência simulada no estágio: ${stage.toUpperCase()}`, `Cliente saiu da página no momento de decidir sobre o(a) ${stage}.`);
    setDropoutTriggered(stage);
    setTimeout(() => {
      setDropoutTriggered(null);
      setCurrentStep(1);
      setCouponApplied(false);
      setShowExitPopup(false);
    }, 3000);
  };

  const applyRetainerCoupon = () => {
    setCouponApplied(true);
    setShowExitPopup(false);
    addSimulationLog('recovery', 'Cupom de Recuperação Ativado!', 'O cliente aceitou o cupom de 10% OFF + brinde premium e continuou a compra.');
  };

  const currentGradient = metalGradients[config.metal];
  const currentStone = stoneColors[config.stone];

  return (
    <div id="customizer-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Simulation Banner / Controller */}
      <div id="sim-hud" className="lg:col-span-12 bg-[#141414] text-white rounded p-4 flex flex-col md:flex-row items-center justify-between gap-4 border border-gray-800 shadow shadow-amber-500/5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#D4AF37]/10 text-[#D4AF37] rounded animate-pulse">
            <RefreshCw className="w-4 h-4" />
          </div>
          <div>
            <h4 id="sim-title" className="font-sans font-bold text-[#D4AF37] text-xs uppercase tracking-wider flex items-center gap-1.5">
              [CONVERSÃO HUD] Simulador de Comportamento do Cliente
            </h4>
            <p className="text-gray-400 text-xs mt-1">
              Forçe ações do usuário para alimentar os relatórios de perda do painel. Compare indicadores com plano de ação Ligado vs. Desligado.
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            id="btn-dropout"
            onClick={simulateAbandonment}
            className="px-3.5 py-1.5 bg-red-950/30 text-red-300 hover:bg-red-950/60 border border-red-900/50 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Simular Abandono
          </button>
          
          {currentStep < 4 && (
            <button
              id="btn-continue-sim"
              onClick={handleNextStep}
              className="px-3.5 py-1.5 bg-[#D4AF37]/10 text-[#D4AF37] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 rounded text-xs font-bold flex items-center gap-1 transition-all cursor-pointer uppercase tracking-wider"
            >
              Avançar Passo
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {dropoutTriggered ? (
        <div id="abandonment-screen" className="lg:col-span-12 h-96 flex flex-col items-center justify-center bg-red-50/50 rounded border border-red-200 p-8 text-center animate-fade-in">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-5 rounded-full shadow border border-red-100 text-red-650 mb-4"
          >
            <LogOut className="w-8 h-8" />
          </motion.div>
          <h2 id="dropout-feed-title" className="text-xl font-serif text-[#141414] font-bold mb-2">Desistência Simulado com Sucesso!</h2>
          <p className="text-[#141414]/70 max-w-sm text-xs">
            O fluxo de abandono em <strong className="text-red-700">"{dropoutTriggered.toUpperCase()}"</strong> foi computado. O painel do comerciante recebeu a notificação e atualizou as taxas de conversão e gargalos em tempo real.
          </p>
          <div className="inline-flex items-center gap-2 mt-6 text-gray-400 text-[10px] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
            Retornando loja para o início da simulação...
          </div>
        </div>
      ) : (
        <>
          {/* Left Column: Premium Preview Canvas */}
          <div id="jewelry-preview-canvas" className="lg:col-span-5 bg-white rounded border border-gray-200 p-5 flex flex-col justify-between min-h-[480px]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 font-bold">visualização 3d simulada</span>
                <span className="px-2 py-0.5 bg-gray-50 text-stone-600 font-sans text-[10px] rounded border border-gray-205 uppercase font-bold tracking-wide">
                  {config.type === 'ring' ? 'Anel de Luxo' : 'Colar Gravado'}
                </span>
              </div>
              
              <h3 id="preview-art-title" className="font-serif text-xl font-medium text-stone-900 leading-tight">
                {config.metal === 'gold' && 'Ouro Amarelo 18k'}
                {config.metal === 'white-gold' && 'Ouro Branco 18k'}
                {config.metal === 'rose-gold' && 'Ouro Rosé 18k'}
                {config.metal === 'platinum' && 'Platina Pura 950'}
              </h3>
              <p className="text-stone-500 text-xs font-serif italic mt-1">
                Com {config.stone === 'diamond' && 'Diamante Brilhante Registrado'}
                {config.stone === 'emerald' && 'Esmeralda Natural Profunda'}
                {config.stone === 'ruby' && 'Rubi de Alta Pureza'}
                {config.stone === 'sapphire' && 'Safira Azul Estrelada'}
                {config.stone === 'rose-quartz' && 'Quartzo Rosa do Amor Cândido'}
              </p>
            </div>

            {/* SVG Visualizer */}
            <div className="flex-1 flex items-center justify-center py-6">
              <div className="relative w-64 h-64 flex items-center justify-center">
                <svg className="w-full h-full drop-shadow-2xl" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={currentGradient.start} />
                      <stop offset="50%" stopColor={currentGradient.mid} />
                      <stop offset="100%" stopColor={currentGradient.end} />
                    </linearGradient>
                    <radialGradient id="stoneGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={currentStone.light} stopOpacity="1" />
                      <stop offset="100%" stopColor={currentStone.deep} stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* CUSTOM PREVIEW RENDERING */}
                  {config.type === 'ring' ? (
                    // RING COMPONENT
                    <g>
                      {/* Ring Band */}
                      <circle cx="100" cy="115" r="50" stroke="url(#metalGrad)" strokeWidth="11" fill="none" />
                      {/* Inner Shine detail */}
                      <circle cx="100" cy="115" r="46.5" stroke="#FFF" strokeWidth="1" strokeOpacity="0.4" fill="none" />
                      
                      {/* Gem Setting Prongs */}
                      <path d="M85 68 L100 58 L115 68" stroke="url(#metalGrad)" strokeWidth="5" strokeLinecap="round" fill="none" />
                      
                      {/* Secondary halo for glow */}
                      <circle cx="100" cy="58" r="16" fill="url(#stoneGlow)" opacity="0.45" />

                      {/* Engraving inscription if exists */}
                      {config.engraving && (
                        <path id="engrave-path" d="M 64 121 A 38 38 0 0 0 136 121" fill="none" stroke="none" />
                      )}
                      
                      {config.engraving && (
                        <text className="font-serif text-[6.5px] font-bold fill-stone-800/70 select-none tracking-widest text-center" textAnchor="middle">
                          <textPath href="#engrave-path" startOffset="50%">
                            {config.engraving.substring(0, 15).toUpperCase()}
                          </textPath>
                        </text>
                      )}

                      {/* Gem Drawing */}
                      {config.stoneCut === 'brilliant' && (
                        <polygon points="100,42 86,54 92,68 108,68 114,54" fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1.5" />
                      )}
                      {config.stoneCut === 'oval' && (
                        <ellipse cx="100" cy="54" rx="14" ry="10" fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1.5" />
                      )}
                      {config.stoneCut === 'emerald' && (
                        <polygon points="88,44 112,44 112,64 88,64" fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1.5" />
                      )}
                      {config.stoneCut === 'heart' && (
                        <path d="M100,64 C100,64 84,48 84,39 C84,33 90,28 96,32 C100,35 100,35 100,35 C100,35 100,35 104,32 C110,28 116,33 116,39 C116,48 100,64 100,64 Z" 
                              transform="translate(100, 50) scale(0.7) translate(-100, -45)"
                              fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1.5" />
                      )}

                      {/* Facet reflections */}
                      <path d="M100,42 L100,68" stroke="#FFF" strokeWidth="1" strokeOpacity="0.5" />
                      <path d="M86,54 L114,54" stroke="#FFF" strokeWidth="1" strokeOpacity="0.5" />
                    </g>
                  ) : (
                    // NECKLACE COMPONENT
                    <g>
                      {/* Necklace Chain */}
                      <path d="M40,40 C60,110 140,110 160,40" stroke="url(#metalGrad)" strokeWidth="3" strokeDasharray="1,2" fill="none" />
                      <path d="M42,40 C61,108 139,108 158,40" stroke="#FFF" strokeWidth="1" strokeOpacity="0.3" fill="none" />

                      {/* Bail component */}
                      <rect x="96" y="93" width="8" height="12" rx="2" fill="url(#metalGrad)" stroke={currentGradient.end} strokeWidth="1" />

                      {/* Pendant plate */}
                      <circle cx="100" cy="116" r="22" fill="url(#metalGrad)" stroke={currentGradient.end} strokeWidth="1.5" />
                      <circle cx="100" cy="116" r="18" fill="none" stroke="#FFF" strokeWidth="0.8" strokeOpacity="0.5" />

                      {/* Pendant gem */}
                      <circle cx="100" cy="116" r="10" fill="url(#stoneGlow)" opacity="0.4" />

                      {config.stoneCut === 'brilliant' && (
                        <polygon points="100,107 92,114 96,123 104,123 108,114" fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1" />
                      )}
                      {config.stoneCut === 'oval' && (
                        <ellipse cx="100" cy="116" rx="8" ry="6" fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1" />
                      )}
                      {config.stoneCut === 'emerald' && (
                        <polygon points="94,111 106,111 106,121 94,121" fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1" />
                      )}
                      {config.stoneCut === 'heart' && (
                        <path d="M100,123 C100,123 90,112 90,106 C90,101 94,97 98,100 C100,102 100,102 100,102 C100,102 100,102 102,100 C106,97 110,101 110,106 C110,112 100,123 100,123 Z" 
                              transform="translate(100, 114) scale(0.65) translate(-100, -114)"
                              fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1" />
                      )}

                      {/* Engraving directly underneath pendant in micro-font */}
                      {config.engraving && (
                        <g transform="translate(100, 131)">
                          <rect x="-24" y="11" width="48" height="9" rx="2" fill="#1C1917" opacity="0.85" />
                          <text x="0" y="18" className="font-mono text-[6px] fill-amber-300 font-bold select-none text-center" textAnchor="middle">
                            {config.engraving.substring(0, 15).toUpperCase()}
                          </text>
                        </g>
                      )}
                    </g>
                  )}
                </svg>

                {/* Subtitle spec sheet detail overlay */}
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-[#141414] text-white border border-gray-800 text-[10px] font-mono py-1 px-3 rounded flex gap-2 items-center tracking-tight">
                  <Gem className="w-3 h-3 text-[#D4AF37]" />
                  <span>PREMIUM GIA GRADE</span>
                  <span className="text-gray-600">|</span>
                  <span className="text-[#D4AF37] font-bold">1.8 CT</span>
                </div>
              </div>
            </div>

            {/* Simulated Live Sales Assistant active widget */}
            <AnimatePresence>
              {showConcierge && (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 20, opacity: 0 }}
                  className="bg-[#141414] text-white p-3 rounded border border-gray-800 flex items-start gap-3 shadow-lg"
                >
                  <div className="relative mt-1">
                    <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-stone-900 font-sans text-xs font-bold ring-2 ring-[#D4AF37]">
                      JS
                    </div>
                    <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-stone-950"></span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-wider font-sans">Suporte Ativo (Concierge)</p>
                    <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">
                      "Olá! Se tiver dúvida na gravação interna, nossos designers ajudam a formatar seu monograma em ouro. Responda essa caixa para falar com um consultor especialista direto no WhatsApp."
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quality badge certifications */}
            <div className="border-t border-gray-200 pt-4 mt-4 flex justify-between items-center text-[10px] text-gray-500 font-sans">
              <span className="flex items-center gap-1 font-bold">
                <ShieldCheck className="w-3 h-3 text-green-700" /> 100% Ouro Certificado
              </span>
              <span className="font-mono">Entrega Segura com Seguro Total</span>
            </div>
          </div>

          {/* Right Column: Steps Stepper & Selections */}
          <div id="config-stepper" className="lg:col-span-7 bg-white rounded border border-gray-200 p-5 flex flex-col justify-between shadow-xs">
            {/* Steps Progress */}
            <div>
              <div className="flex justify-between items-center pb-5 border-b border-gray-200 mb-5">
                {[
                  { n: 1, label: 'Estrutura' },
                  { n: 2, label: 'Gravação' },
                  { n: 3, label: 'Sacola' },
                  { n: 4, label: 'Finalizar' }
                ].map((s) => (
                  <div key={s.n} className="flex items-center gap-1.5">
                    <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                      currentStep === s.n 
                        ? 'bg-[#141414] text-white ring-2 ring-stone-100' 
                        : currentStep > s.n 
                        ? 'bg-amber-100 text-[#D4AF37]' 
                        : 'bg-stone-100 text-[#141414]/40'
                    }`}>
                      {currentStep > s.n ? <Check className="w-3 h-3" /> : s.n}
                    </div>
                    <span className={`text-[11px] font-sans uppercase font-bold tracking-wider hidden sm:inline ${
                      currentStep === s.n ? 'text-[#141414]' : 'text-gray-400'
                    }`}>
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* STEP 1: BASE METAL AND STYLE */}
              {currentStep === 1 && (
                <div id="step-1-content" className="space-y-5 animate-fade-in">
                  <div>
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#D4AF37]">Passo 1 de 4</span>
                    <h2 className="text-xl font-serif text-[#141414] font-bold">Estilo & Metal Nobre</h2>
                    <p className="text-gray-500 text-xs mt-1">Selecione o modelo da joia customizada e o metal base correspondente.</p>
                  </div>

                  {/* Piece selector */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest">Peça de Customização</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'ring', label: 'Anel Solitário de Luxo', count: 'Standard R$ 2.400' },
                        { id: 'necklace', label: 'Colar de Elo Veneziano', count: 'Standard R$ 3.100' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          id={`piece-${item.id}`}
                          onClick={() => setConfig({ ...config, type: item.id as JewelryType })}
                          className={`p-3 rounded border text-left transition-all cursor-pointer ${
                            config.type === item.id 
                              ? 'border-[#D4AF37] bg-amber-50/10 ring-1 ring-[#D4AF37]' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <span className="block text-xs font-serif font-bold text-[#141414]">{item.label}</span>
                          <span className="block text-[10px] text-gray-505 font-mono mt-0.5">{item.count}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Metal Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest">Selecione o Metal de Acabamento</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { id: 'gold', label: 'Ouro Amarelo', spec: '18 carats', color: 'bg-[#EAB308]', add: '+$600' },
                        { id: 'white-gold', label: 'Ouro Branco', spec: '18 carats/Ródio', color: 'bg-stone-350', add: '+$750' },
                        { id: 'rose-gold', label: 'Ouro Rosé', spec: '18 carats premium', color: 'bg-[#FDA4AF]', add: '+$650' },
                        { id: 'platinum', label: 'Platina Puríssima', spec: '950 Pureza GIA', color: 'bg-stone-100 border border-stone-250', add: '+$1100' }
                      ].map((metal) => (
                        <button
                          key={metal.id}
                          id={`metal-${metal.id}`}
                          onClick={() => setConfig({ ...config, metal: metal.id as MetalType })}
                          className={`p-2 rounded border text-center transition-all cursor-pointer ${
                            config.metal === metal.id 
                              ? 'border-[#D4AF37] bg-amber-50/10 ring-1 ring-[#D4AF37]' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className={`w-5.5 h-5.5 rounded-full mx-auto ${metal.color} mb-1.5 flex items-center justify-center`}>
                            {config.metal === metal.id && <Check className="w-3 h-3 text-stone-900" />}
                          </div>
                          <span className="block text-[11px] font-sans font-bold text-[#141414] leading-tight">{metal.label}</span>
                          <span className="block text-[9px] text-gray-400 font-mono mt-0.5">{metal.spec}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size selector */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest">Tamanho da Circunferência</label>
                      <span className="text-xs font-sans font-bold text-[#141414]">Métrica: {config.size}</span>
                    </div>
                    <input
                      id="size-range"
                      type="range"
                      min="10"
                      max="24"
                      value={config.size}
                      onChange={(e) => setConfig({ ...config, size: parseInt(e.target.value) })}
                      className="w-full accent-[#D4AF37] bg-gray-100 h-1.5 rounded cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] font-mono text-gray-400">
                      <span>Tamanho 10 (Mín)</span>
                      <span>Padrão Brasileiro</span>
                      <span>Tamanho 24 (Máx)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: STONE SELECTION AND ENGRAVING */}
              {currentStep === 2 && (
                <div id="step-2-content" className="space-y-5 animate-fade-in">
                  <div>
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#D4AF37]">Passo 2 de 4</span>
                    <h2 className="text-xl font-serif text-[#141414] font-bold">Gema Preciosa & Detalhe Interno</h2>
                    <p className="text-gray-505 text-xs mt-1">Configure o diamante ou gema natural de lapidação nobre e grave um nome ou data eterna.</p>
                  </div>

                  {/* Gem selection grid */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest">Selecione a Gema</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { id: 'diamond', label: 'Diamante Natural', desc: 'Límpido, GIA Excelente F', color: 'text-sky-500' },
                        { id: 'emerald', label: 'Esmeralda Colombiana', desc: 'Verde inteso, inclusões finas', color: 'text-emerald-500' },
                        { id: 'ruby', label: 'Rubi de Mianmar', desc: 'Pigeon blood, brilho ardente', color: 'text-rose-600' },
                        { id: 'sapphire', label: 'Safira de Caxemira', desc: 'Azul real profundo escuro', color: 'text-blue-600' }
                      ].map((stone) => (
                        <button
                          key={stone.id}
                          id={`stone-${stone.id}`}
                          onClick={() => setConfig({ ...config, stone: stone.id as StoneType })}
                          className={`p-3 rounded border text-left flex items-center justify-between transition-all cursor-pointer ${
                            config.stone === stone.id 
                              ? 'border-[#D4AF37] bg-amber-50/10 ring-1 ring-[#D4AF37]' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div>
                            <span className="block text-xs font-bold text-[#141414]">{stone.label}</span>
                            <span className="block text-[10px] text-gray-400 font-sans mt-0.5">{stone.desc}</span>
                          </div>
                          <Gem className={`w-4.5 h-4.5 ${stone.color}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Gem Cut */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest">FORMATO DA LAPIDAÇÃO</label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { id: 'brilliant', label: 'Brilhante' },
                        { id: 'oval', label: 'Oval' },
                        { id: 'emerald', label: 'Octogonal' },
                        { id: 'heart', label: 'Coração' }
                      ].map((cut) => (
                        <button
                          key={cut.id}
                          id={`cut-${cut.id}`}
                          onClick={() => setConfig({ ...config, stoneCut: cut.id as StoneCut })}
                          className={`py-2 px-1 text-xs rounded border text-center transition-all cursor-pointer ${
                            config.stoneCut === cut.id
                              ? 'border-[#141414] bg-[#141414] text-white font-bold'
                              : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'
                          }`}
                        >
                          {cut.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Engraving Inscription Input */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label id="lbl-engrave" className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest">Gravação Personalizada (Gratuita)</label>
                      <span className="text-[10px] font-mono text-gray-400">Limiar: {config.engraving.length}/15 caracteres</span>
                    </div>
                    <div className="relative">
                      <input
                        id="input-engraving"
                        type="text"
                        maxLength={15}
                        value={config.engraving}
                        onChange={(e) => setConfig({ ...config, engraving: e.target.value })}
                        placeholder="Ex: AMOR ETERNO, MARCOS & ANA..."
                        className="w-full px-4 py-2.5 bg-gray-50 text-[#141414] border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37] font-serif uppercase tracking-widest text-center text-xs"
                      />
                    </div>
                    <p className="text-[10px] text-gray-450 font-sans mt-1 leading-snug">Sua mensagem eterna será gravada a laser com diamante na lateral interna metálica da joia.</p>
                  </div>
                </div>
              )}

              {/* STEP 3: CART SACADA AND PREMIUM OPTIONS */}
              {currentStep === 3 && (
                <div id="step-3-content" className="space-y-5 animate-fade-in">
                  <div>
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#D4AF37]">Passo 3 de 4</span>
                    <h2 className="text-xl font-serif text-[#141414] font-bold">Sua Sacola de Luxo</h2>
                    <p className="text-gray-505 text-xs mt-1">Revise seu pedido personalizado antes de prosseguir com as opções de embalagem de alto padrão.</p>
                  </div>

                  {/* Main Product Card */}
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded flex items-center gap-4">
                    <div className="w-16 h-16 rounded bg-white border border-gray-200 flex items-center justify-center p-1">
                      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
                        <circle cx="50" cy="55" r="30" stroke="url(#metalGrad)" strokeWidth="8" fill="none" />
                        <circle cx="50" cy="22" r="8" fill="url(#stoneGlow)" opacity="0.4" />
                        <polygon points="50,14 43,21 46,28 54,28 57,21" fill={currentStone.primary} stroke={currentStone.deep} strokeWidth="1" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-serif text-sm font-bold text-[#141414]">
                        {config.type === 'ring' ? 'Anel Solitário Gravado' : 'Colar de Elo Veneziano Gravado'}
                      </h4>
                      <p className="text-[10px] text-gray-500 font-sans uppercase font-bold tracking-wider mt-1">
                        {config.metal.toUpperCase()} + {config.stone.toUpperCase()} (Tamanho {config.size})
                      </p>
                      {config.engraving && (
                        <span className="inline-block mt-1.5 px-2 py-0.5 bg-amber-50 rounded border border-amber-200 text-[9px] text-amber-805 font-mono uppercase font-bold tracking-wider">
                          "Gravação: {config.engraving.toUpperCase()}"
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="block text-xs font-bold text-[#141414] font-mono">R$ {subtotal.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>

                  {/* Up-Sell Premium Gift box */}
                  <div className="p-3.5 border border-gray-200 rounded hover:bg-gray-50 transition-all">
                    <div className="flex items-start gap-3">
                      <input
                        id="checkbox-box-premium"
                        type="checkbox"
                        checked={config.boxPremium}
                        onChange={(e) => setConfig({ ...config, boxPremium: e.target.checked })}
                        className="mt-1 accent-[#D4AF37] h-3.5 w-3.5 rounded cursor-pointer"
                      />
                      <div className="flex-1">
                        <label htmlFor="checkbox-box-premium" className="block text-xs font-serif font-bold text-[#141414] cursor-pointer">
                          Adicionar Estojo Especial de Couro Costurado à Mão (+ R$ 150)
                        </label>
                        <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                          Inclui interior aveludado italiano, lâmpada LED embutida para destacar o brilho da lapidação e certificado físico impresso GIA original.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Subtotal & Promo calculations */}
                  <div className="bg-gray-50 border border-gray-200 p-3.5 rounded space-y-2">
                    <div className="flex justify-between text-xs text-gray-505 font-sans">
                      <span>Valor Base + Customização:</span>
                      <span className="font-mono">R$ {subtotal.toLocaleString('pt-BR')}</span>
                    </div>

                    {couponApplied && (
                      <div className="flex justify-between text-xs text-green-700 font-bold">
                        <span className="flex items-center gap-1">
                          <Ticket className="w-3.5 h-3.5" /> Retenção Emergencial (CONVERSAO10):
                        </span>
                        <span className="font-mono">- R$ {discount.toLocaleString('pt-BR')}</span>
                      </div>
                    )}

                    {couponApplied && (
                      <div className="flex justify-between text-[11px] text-green-700 font-medium italic">
                        <span>Brinde Garantido:</span>
                        <span>Estojo Premium Cortesia</span>
                      </div>
                    )}

                    <div className="flex justify-between text-xs text-gray-505 font-sans">
                      <span>Frete Internacional Expresso:</span>
                      <span className="font-mono text-green-700 text-xs font-bold">GRÁTIS (Segurado)</span>
                    </div>

                    <div className="border-t border-gray-300 mt-2.5 pt-2.5 flex justify-between items-center">
                      <span className="font-serif text-sm font-bold text-[#141414] uppercase tracking-wider">Total Garantido:</span>
                      <span className="font-mono text-base font-bold text-[#D4AF37]">R$ {total.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: FINAL CHECKOUT & GUARANTEES */}
              {currentStep === 4 && (
                <div id="step-4-content" className="space-y-4 animate-fade-in">
                  <div>
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#D4AF37]">Passo 4 de 4</span>
                    <h2 className="text-xl font-serif text-[#141414] font-bold">Checkout Premium Seguro</h2>
                    <p className="text-gray-505 text-xs mt-1">Conclua o preenchimento de faturamento simplificado.</p>
                  </div>

                  {/* Transparent Safety badges active representation */}
                  {isTransparentTrustActive && (
                    <div id="trust-container" className="grid grid-cols-3 gap-2 py-0.5">
                      {[
                        { title: 'Garantia Eterna', desc: 'Certificado de Metal' },
                        { title: 'Selo GIA Genuíno', desc: 'Rastreabilidade total' },
                        { title: 'Seguro Zurich', desc: 'Protegido até a entrega' }
                      ].map((t, idx) => (
                        <div key={idx} className="bg-green-50/40 border border-green-200 text-center p-2 rounded">
                          <Award className="w-3.5 h-3.5 text-green-700 mx-auto mb-1" />
                          <h5 className="text-[9px] font-bold text-green-950 font-sans tracking-wide uppercase leading-tight">{t.title}</h5>
                          <p className="text-[8px] text-[#141414]/50 mt-0.5 leading-none">{t.desc}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Basic high fidelity form */}
                  <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest block">Seu Nome Completo</label>
                        <input
                          id="input-name"
                          type="text"
                          required
                          defaultValue="Glauco V."
                          placeholder="Ex: Glauco de Souza"
                          className="w-full px-3 py-2 bg-gray-50 font-sans text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest block">E-mail para Rastreio</label>
                        <input
                          id="input-email"
                          type="email"
                          required
                          defaultValue="glauvmm@gmail.com"
                          placeholder="e.g. glauvmm@gmail.com"
                          className="w-full px-3 py-2 bg-gray-50 font-sans text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest block font-bold leading-normal">CPF para Nota Fiscal Eletrônica</label>
                      <input
                        id="input-cpf"
                        type="text"
                        required
                        defaultValue="123.456.789-00"
                        placeholder="000.000.000-00"
                        className="w-full px-3 py-2 bg-gray-50 font-sans text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                      />
                    </div>

                    {/* Method Selector */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest block">Forma de Pagamento</label>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-2 border border-[#141414] bg-gray-50 text-[#141414] rounded flex items-center justify-between cursor-pointer">
                          <span className="text-xs font-bold font-sans">Pix (10% de Brinde Ativo)</span>
                          <span className="w-2 h-2 rounded-full bg-[#D4AF37]"></span>
                        </div>
                        <div className="p-2 border border-gray-250 text-gray-400 rounded flex items-center justify-between cursor-not-allowed bg-gray-50/50">
                          <span className="text-xs">Cartão de Crédito</span>
                          <Lock className="w-3 h-3 text-gray-300" />
                        </div>
                      </div>
                    </div>

                    {/* PIX Details simulation */}
                    <div className="p-3 bg-gray-50 rounded border border-gray-200 flex items-center gap-4">
                      <div className="w-12 h-12 bg-white p-1 rounded border border-gray-200 flex items-center justify-center">
                        {/* Fake Pix QR Code representation */}
                        <div className="w-full h-full bg-[#141414] relative">
                          <div className="absolute inset-1.5 bg-white flex flex-wrap gap-1 p-0.5">
                            {Array.from({ length: 16 }).map((_, i) => (
                              <div key={i} className={`w-1.5 h-1.5 ${i % 3 === 0 ? 'bg-black' : 'bg-transparent border border-black'} rounded-[0.5px]`}></div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex-1">
                        <span className="text-[9px] font-sans font-bold uppercase text-[#D4AF37] tracking-wider">Desconto Pix Ativo</span>
                        <p className="text-xs text-[#141414] font-bold">Escaneie o QR Code / Copie o Pix no Checkout</p>
                        <p className="text-[10px] text-gray-500 font-sans mt-0.5 font-bold leading-tight">Valor Faturado: R$ {total.toLocaleString('pt-BR')}</p>
                      </div>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Stepper Footer Action Controls */}
            <div className="border-t border-gray-200 pt-5 mt-5 flex justify-between items-center">
              {currentStep > 1 ? (
                <button
                  id="btn-back"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="px-4 py-2 bg-white text-stone-600 border border-gray-300 hover:bg-gray-50 rounded text-xs font-bold transition-all cursor-pointer"
                >
                  Voltar
                </button>
              ) : (
                <div />
              )}

              <button
                id="btn-primary-action"
                onClick={handleNextStep}
                className="px-5 py-2.5 bg-[#141414] text-white hover:bg-stone-900 rounded text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider"
              >
                {currentStep === 4 ? 'Concluir Compra e Gerar Pedido' : 'Prosseguir para o Próximo Passo'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Exit Intent Retention Dialog Modal */}
      <AnimatePresence>
        {showExitPopup && (
          <div id="exit-intent-modal" className="fixed inset-0 bg-[#141414]/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded max-w-md w-full p-6 shadow-2xl border border-[#D4AF37] relative"
            >
              {/* Premium Top border stripe */}
              <div className="h-1.5 bg-[#D4AF37] absolute top-0 left-0 right-0 rounded-t"></div>
              
              <div className="text-center pt-2">
                <div className="w-12 h-12 rounded bg-amber-50 text-[#D4AF37] flex items-center justify-center mx-auto mb-3 border border-amber-200">
                  <Ticket className="w-6 h-6" />
                </div>
                
                <h3 id="exit-modal-title" className="font-serif text-lg font-bold text-[#141414]">
                  Espere! Não perca sua joia sob medida.
                </h3>
                
                <p className="text-gray-500 text-xs mt-2 leading-relaxed">
                  Para ajudar você a fechar a compra hoje, geramos um benefício exclusivo temporário de prevenção de perda:
                </p>

                {/* Offer visual box */}
                <div className="my-4 p-4 bg-amber-50/20 border border-amber-200 rounded">
                  <div className="flex justify-around items-center text-center">
                    <div>
                      <span className="block text-lg font-bold text-[#D4AF37] font-mono">10% OFF</span>
                      <span className="text-[10px] uppercase font-mono text-gray-400 tracking-tight">Cupom Automático</span>
                    </div>
                    <div className="h-8 w-px bg-amber-200"></div>
                    <div>
                      <span className="block text-lg font-bold text-[#D4AF37] font-mono">GRÁTIS</span>
                      <span className="text-[10px] uppercase font-mono text-gray-400 tracking-tight">Estojo Premium Couro</span>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-[#D4AF37] font-mono uppercase bg-amber-50/80 inline-block px-3 py-1 rounded border border-amber-200 mb-4 font-bold tracking-wider">
                  Código reservado: CONVERSAO10
                </p>

                <div className="flex flex-col gap-2">
                  <button
                    id="btn-apply-coupon"
                    onClick={applyRetainerCoupon}
                    className="w-full py-2.5 bg-[#D4AF37] text-stone-950 font-bold rounded text-xs hover:bg-[#c4a030] shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    Aplicar Desconto e Concluir Joia
                  </button>
                  <button
                    id="btn-decline-coupon"
                    onClick={() => {
                      setShowExitPopup(false);
                      // Force abandonment
                      onDropout(getStageFromStep(currentStep));
                      addSimulationLog('dropout', `Cliente Rejeitou Oferta e Abandonou`, `Desistência concluída no estágio Cart mesmo após oferta exit-intent.`);
                      setDropoutTriggered(getStageFromStep(currentStep));
                      setTimeout(() => {
                        setDropoutTriggered(null);
                        setCurrentStep(1);
                      }, 3000);
                    }}
                    className="w-full py-2 bg-gray-100 text-gray-500 hover:bg-gray-200 text-xs rounded font-bold transition-all cursor-pointer uppercase tracking-wider"
                  >
                    Não, quero sair e perder meu design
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
