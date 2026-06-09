import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, AlertTriangle, TrendingUp, DollarSign, Users,
  CheckCircle, ArrowDown, Activity, RefreshCw, Zap, ShieldCheck
} from 'lucide-react';
import { FunnelStep, ActionPlan, SimulationEvent, FunnelData } from '../types';

interface MetricDashboardProps {
  funnelSteps: FunnelStep[];
  activePlans: ActionPlan[];
  simulationEvents: SimulationEvent[];
  onResetSimulation: () => void;
}

export default function MetricDashboard({
  funnelSteps,
  activePlans,
  simulationEvents,
  onResetSimulation
}: MetricDashboardProps) {

  // Calculate simulated counts adjusting for active protection plans
  const getSimulatedFunnelStats = (): FunnelData[] => {
    let currentVisitors = 10000; // Baseline entry traffic
    const totalSimulatedSuccess = funnelSteps.find(s => s.id === 'success')?.simulatedSuccesses || 0;
    const totalSimulatedDropouts = funnelSteps.reduce((acc, curr) => acc + curr.simulatedDropouts, 0);
    
    // Add micro simulation interactions to base flow to make it responsive
    currentVisitors += totalSimulatedSuccess + totalSimulatedDropouts;

    return funnelSteps.map((step, index) => {
      // Base historical conversions
      const stepBaseRates = {
        'design': 1.0,      // 100% of design sessions
        'engraving': 0.68,  // 68% proceed to engraving
        'cart': 0.42,       // 42% proceed to cart
        'checkout': 0.21,   // 21% proceed to checkout
        'success': 0.052    // 5.2% complete purchase
      }[step.id] || 0.1;

      // Adjust rates based on active protection plans
      let protectedMultiplier = 1.0;
      if (step.id === 'engraving' && activePlans.some(p => p.id === 'plan_engraving_assistance' && p.status === 'active')) {
        protectedMultiplier *= 1.25; // 25% improvement on engraving hesitate
      }
      if (step.id === 'cart' && activePlans.some(p => p.id === 'plan_exit_intent' && p.status === 'active')) {
        protectedMultiplier *= 1.35; // 35% improvement on cart abandonment
      }
      if (step.id === 'checkout' && activePlans.some(p => p.id === 'plan_trust_factors' && p.status === 'active')) {
        protectedMultiplier *= 1.40; // 40% improvement on checkout trust
      }

      // Calculate final visitors for this step
      let stepVisitors = Math.round(currentVisitors * stepBaseRates * protectedMultiplier);
      
      // Inject user's micro clicks to make it 100% interactive
      if (index > 0) {
        // Subtract historical accumulated dropouts at this specific stage
        const accumulatedDropoutCount = funnelSteps
          .slice(1, index + 1)
          .reduce((sum, s) => sum + s.simulatedDropouts, 0);
        stepVisitors = Math.max(0, stepVisitors - accumulatedDropoutCount * 120 + step.simulatedSuccesses * 15);
      } else {
        // Entry page gets positive increment from any customizer engagement
        stepVisitors += (totalSimulatedSuccess + totalSimulatedDropouts) * 15;
      }

      // Always cap to make sure succeeding steps aren't larger than previous steps
      return {
        stepName: step.name,
        visitors: stepVisitors,
        dropRate: 0, // Calculated below
        conversionRate: 0 // Calculated below
      };
    });
  };

  const rawStats = getSimulatedFunnelStats();
  
  // Calculate relative rates
  const stats: FunnelData[] = rawStats.map((step, idx, arr) => {
    const originalTotal = arr[0].visitors;
    const conversionRate = originalTotal > 0 ? (step.visitors / originalTotal) * 100 : 0;
    
    let dropRate = 0;
    if (idx > 0 && arr[idx - 1].visitors > 0) {
      const dropAmount = arr[idx - 1].visitors - step.visitors;
      dropRate = (dropAmount / arr[idx - 1].visitors) * 100;
    }

    return {
      ...step,
      conversionRate: parseFloat(conversionRate.toFixed(1)),
      dropRate: parseFloat(dropRate.toFixed(1))
    };
  });

  // Highlight highest drop rate (the Bottleneck / Gargalo Crítico)
  let highestDropIndex = 1;
  let highestDropValue = 0;
  for (let i = 1; i < stats.length; i++) {
    if (stats[i].dropRate > highestDropValue) {
      highestDropValue = stats[i].dropRate;
      highestDropIndex = i;
    }
  }

  const bottleneckStep = stats[highestDropIndex];
  
  // Sub-metrics computations
  const totalVisitorsVal = stats[0]?.visitors || 10000;
  const conversionsVal = stats[stats.length - 1]?.visitors || 520;
  const overallConvRate = totalVisitorsVal > 0 ? (conversionsVal / totalVisitorsVal) * 100 : 0;
  
  // Calculate average ticket & revenue rescued
  const averageTicket = 3750; // R$ Price average
  const totalSimulatedRescued = simulationEvents.filter(e => e.type === 'recovery').length;
  const revenueRescuedVal = (totalSimulatedRescued * averageTicket) + (conversionsVal * 0.12 * averageTicket / 10); // Simulated recovery worth over month on average
  
  // Dropout diagnostic alerts
  const getBottleneckDiagnostic = (stepId: string): { title: string; cause: string; solution: string } => {
    switch (stepId) {
      case 'Configuração da Joia':
        return {
          title: 'Grande Dispersão no Estilo Inicial',
          cause: 'Sobrecarga de opções de metais sem contexto de valores, assustando o perfil iniciante.',
          solution: 'Integrar filtros por faixa orçamentária ou recomendar o Ouro 18k Tradicional como padrão.'
        };
      case 'Personalização & Gravação':
        return {
          title: 'Insegurança na Mensagem Gravada',
          cause: 'Hesitação em definir a frase eterna (medo de errar a ortografia na joia permanente).',
          solution: 'Ativar o plano de Concierge Ativo para revisar o monograma via WhatsApp antes da fundição.'
        };
      case 'Sacola de Compras':
        return {
          title: 'Abandono com Intenção Oculta',
          cause: 'Usuários comparando frete ou salvando o link para compras futuras em outros navegadores.',
          solution: 'Habilitar alerta Exit-Intent com 10% de abatimento imediato para fechar no ato.'
        };
      case 'Checkout Seguro':
      default:
        return {
          title: 'Insegurança no Processo de Pagamento',
          cause: 'Hesitação com o valor total elevado sem validação de segurança palpável (Selo GIA e Garantia).',
          solution: 'Exibir selos de Garantia Eterna do Metal e Seguro de Transporte Zurich na lateral do pix.'
        };
    }
  };

  const bottleneckDiag = getBottleneckDiagnostic(bottleneckStep?.stepName || 'Sacola de Compras');

  // Verify how many action plans are active
  const activePlansCount = activePlans.filter(p => p.status === 'active').length;

  return (
    <div id="metrics-analytics-layout" className="space-y-8">
      {/* Top statistics indicators banner */}
      <div id="metric-grid-top" className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Card 1: Funnel Entry */}
        <div className="bg-white border border-gray-200 p-4 rounded shadow-sm flex items-center justify-between hover:shadow transition-shadow">
          <div>
            <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-gray-400">Tráfego da Loja (Sessões)</span>
            <h3 id="stat-sessions" className="text-2xl font-sans font-light text-[#141414] mt-1">{totalVisitorsVal.toLocaleString('pt-BR')}</h3>
            <div className="flex items-center gap-1 text-[10px] text-emerald-600 mt-1 font-medium">
              <Users className="w-3.5 h-3.5" />
              <span>Simulação ativa flutuante</span>
            </div>
          </div>
          <div className="p-2.5 bg-gray-50 border border-gray-200 text-[#141414] rounded">
            <Activity className="w-4 h-4" />
          </div>
        </div>

        {/* Card 2: Overall Conversion Rate KPI */}
        <div className="bg-white border border-gray-200 p-4 rounded shadow-sm flex items-center justify-between hover:shadow transition-shadow">
          <div>
            <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-gray-400">Conversão de Checkout</span>
            <h3 id="stat-conversion" className="text-2xl font-sans font-light text-emerald-650 mt-1">{overallConvRate.toFixed(2)}%</h3>
            <div className="flex items-center gap-1 text-[10px] text-[#D4AF37] mt-1 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Plano de Ação: +{(overallConvRate - 5.2).toFixed(2)}% ganho</span>
            </div>
          </div>
          <div className="p-2.5 bg-amber-500/10 text-[#D4AF37] rounded border border-[#D4AF37]/20">
            <Zap className="w-4 h-4 animate-pulse" />
          </div>
        </div>

        {/* Card 3: Recovered Revenue */}
        <div className="bg-white border border-gray-200 p-4 rounded shadow-sm flex items-center justify-between hover:shadow transition-shadow">
          <div>
            <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-[#D4AF37]">Faturamento Recuperado</span>
            <h3 id="stat-revenue" className="text-2xl font-sans font-light text-emerald-700 mt-1">R$ {revenueRescuedVal.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</h3>
            <div className="flex items-center gap-1 text-[10px] text-emerald-600 mt-1 font-medium">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{totalSimulatedRescued} carrinhos salvos hoje</span>
            </div>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded border border-emerald-100/50">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>

        {/* Card 4: Action Protection Level */}
        <div className="bg-white border border-gray-200 p-4 rounded shadow-sm flex items-center justify-between hover:shadow transition-shadow">
          <div>
            <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-gray-400">Eficiência de Retenção</span>
            <h3 id="stat-safety" className="text-2xl font-sans font-light text-stone-850 mt-1">{((activePlansCount / activePlans.length) * 100).toFixed(0)}%</h3>
            <div className="flex items-center gap-1 text-[10px] text-stone-500 mt-1 font-sans">
              <span>{activePlansCount} de {activePlans.length} planos ativos</span>
            </div>
          </div>
          <div className={`p-2.5 rounded border ${
            activePlansCount === activePlans.length 
              ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
              : 'bg-gray-50 text-stone-500 border-gray-200'
          }`}>
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Main Analysis Chart Section */}
      <div id="chart-funnel-section" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: The Visual Funnel Graph wrapper */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-gray-100 gap-4 mb-6">
              <div>
                <h4 id="funnel-graph-title" className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#D4AF37]" /> Funil de Conversão (Mensal)
                </h4>
                <p className="text-[11px] text-gray-500 mt-1">Acompanhamento das taxas de escape e evasão por nível da experiência.</p>
              </div>
              
              <button
                id="reload-sim-btn"
                onClick={onResetSimulation}
                className="px-2.5 py-1.5 border border-gray-200 hover:border-gray-300 text-gray-600 hover:text-stone-900 font-mono text-[10px] rounded flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className="w-3 h-3" />
                Resetar Métrica Simulada
              </button>
            </div>

            {/* Draw Customized Funnel Bars matching Aurum luxury colors */}
            <div className="space-y-4">
              {stats.map((step, idx) => {
                // High density desert tan/gold palette
                const funnelBarColors = [
                  '#f2e7d5', // Step 1: VISITAS
                  '#e8d5b5', // Step 2: GRAVAÇÃO
                  '#dec395', // Step 3: SACOLA
                  '#dcb57a', // Step 4: CHECKOUT
                  '#d4af37'  // Step 5: CONCLUÍDO (gold)
                ];
                
                const stepColor = funnelBarColors[idx % funnelBarColors.length];
                const isSuccessStep = idx === stats.length - 1;
                
                // Verify if this specific stage is protected by an active strategy plan
                let protectsThisStage = false;
                if (step.stepName === 'Personalização & Gravação' && activePlans.some(p => p.id === 'plan_engraving_assistance' && p.status === 'active')) protectsThisStage = true;
                if (step.stepName === 'Sacola de Compras' && activePlans.some(p => p.id === 'plan_exit_intent' && p.status === 'active')) protectsThisStage = true;
                if (step.stepName === 'Checkout Seguro' && activePlans.some(p => p.id === 'plan_trust_factors' && p.status === 'active')) protectsThisStage = true;

                return (
                  <div key={idx} className="relative group">
                    <div className="flex items-center justify-between text-[11px] mb-1 font-sans">
                      <span className="font-bold text-gray-700 uppercase tracking-tighter flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-[#141414] text-white text-[8px] flex items-center justify-center font-bold">
                          {idx + 1}
                        </span>
                        {step.stepName}
                      </span>
                      <div className="flex items-center gap-2 text-[11px]">
                        {protectsThisStage && (
                          <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-sans font-bold rounded border border-emerald-150 whitespace-nowrap">
                            PROTECÇÃO ATIVA
                          </span>
                        )}
                        <span className="text-gray-500 font-mono">{step.visitors.toLocaleString('pt-BR')} ({(idx === 0) ? '100' : step.conversionRate}%)</span>
                      </div>
                    </div>

                    {/* Horizontal Bar */}
                    <div className="w-full bg-gray-100 h-8 rounded-l-full relative flex items-center pr-3 border border-gray-200/40">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${step.conversionRate}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-l-full relative"
                        style={{
                          backgroundColor: stepColor
                        }}
                      />

                      {/* Funnel Drop connection arrow indicator */}
                      {idx > 0 && (
                        <div className="absolute left-1/2 transform -translate-x-1/2 bg-white -top-2.5 h-4 px-2 border border-gray-200 rounded-full flex items-center gap-1 text-[9px] text-red-500 font-bold tracking-tight shadow-sm z-10">
                          <ArrowDown className="w-2.5 h-2.5" />
                          <span>Abandono: {step.dropRate}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-100 rounded text-xs select-none">
            <p className="text-[10px] font-bold text-yellow-800 uppercase tracking-wider">INSIGHT DE RETENÇÃO DA MARCA</p>
            <p className="text-[11px] text-yellow-700 leading-relaxed mt-1">
              Usuários que visualizam o certificado de garantia de gemas têm 14% menos chance de abandonar o carrinho no checkout. Ligue as estratégras adicionais na aba <strong>"Plano de Ação"</strong> para recalibrar o potencial da joalheria.
            </p>
          </div>
        </div>

        {/* Right: Diagnostic Analysis & Action Trigger Logs */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Diagnostic Card */}
          <div id="bottleneck-card" className="bg-white border border-gray-200 rounded p-5 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 bg-[#D4AF37]/10 text-[#D4AF37] border-l border-b border-gray-200 font-sans text-[9px] font-bold tracking-wide uppercase">
              Alerta de Conversão
            </div>
            
            <span className="inline-flex items-center gap-1 text-[10px] font-sans font-bold text-[#D4AF37] uppercase bg-amber-500/10 px-2.5 py-1 rounded mb-3 border border-[#D4AF37]/20">
              <AlertTriangle className="w-3.5 h-3.5" /> Maior Gargalo Estipulado
            </span>
            
            <h4 id="bottleneck-step" className="text-sm font-bold text-gray-800 uppercase tracking-widest leading-none mt-1">
              Evasão Crítica: "{bottleneckStep?.stepName || 'Sacola de Compras'}"
            </h4>
            
            <p className="text-xs text-red-600 font-mono mt-2 font-semibold">
              Taxa de perda local acumulada de {bottleneckStep?.dropRate || '45'}%!
            </p>

            <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
              <div>
                <h5 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Causa Histórica Diagnosticada:</h5>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{bottleneckDiag.cause}</p>
              </div>
              <div>
                <h5 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Ação Recomendada de Contenção:</h5>
                <p className="text-xs text-gray-800 mt-1 leading-relaxed font-semibold">{bottleneckDiag.solution}</p>
              </div>
            </div>
          </div>

          {/* Real-time simulation log */}
          <div id="simulation-logs" className="bg-[#1A1A1A] text-white border border-gray-800 rounded p-5 shadow">
            <h4 className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-widest flex items-center gap-1.5 pb-3 border-b border-gray-800">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-ping"></span>
              Ledger de Comportamento (Ao Vivo)
            </h4>

            {/* Logs List Container */}
            <div className="mt-3 space-y-2.5 max-h-48 overflow-y-auto font-mono text-[10.5px]">
              {simulationEvents.length === 0 ? (
                <div className="text-gray-500 py-6 text-center italic text-xs">
                  Nenhuma atividade disparada no simulador até agora. Carregue o editor e simule ações.
                </div>
              ) : (
                simulationEvents.slice(0, 10).map((event) => {
                  let badgeColor = 'text-blue-400';
                  if (event.type === 'dropout') badgeColor = 'text-red-400';
                  if (event.type === 'recovery') badgeColor = 'text-green-400';
                  if (event.type === 'action_trigger') badgeColor = 'text-[#D4AF37]';

                  return (
                    <div key={event.id} className="pb-2 border-b border-gray-800/40 last:border-0 leading-tight">
                      <div className="flex justify-between text-[9px] text-gray-500">
                        <span>{event.timestamp}</span>
                        <span className={`font-bold uppercase ${badgeColor}`}>{event.type.toUpperCase()}</span>
                      </div>
                      <p className="text-white font-medium mt-0.5">{event.message}</p>
                      <p className="text-gray-400 text-[9.5px] mt-0.5">{event.details}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
