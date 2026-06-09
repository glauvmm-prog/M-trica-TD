import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Check, Power, AlertTriangle, Play, Sparkles, Send, 
  BookOpen, HelpCircle, Compass, RotateCcw, Award, Target, MessageSquare, RefreshCw
} from 'lucide-react';
import { ActionPlan, FunnelStep } from '../types';

interface ActionPlanUIProps {
  actionPlans: ActionPlan[];
  funnelSteps: FunnelStep[];
  onTogglePlan: (id: string) => void;
  onCreatePlan: (plan: ActionPlan) => void;
  onResetPlans: () => void;
  addSimulationLog: (type: 'progress' | 'dropout' | 'recovery' | 'success' | 'action_trigger', message: string, details: string) => void;
}

export default function ActionPlanUI({
  actionPlans,
  funnelSteps,
  onTogglePlan,
  onCreatePlan,
  onResetPlans,
  addSimulationLog
}: ActionPlanUIProps) {
  
  // Custom plan creation state
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [newPlan, setNewPlan] = useState<Partial<ActionPlan>>({
    title: '',
    description: '',
    stage: 'design',
    indicatorName: 'Taxa de Retenção',
    targetValue: 85,
    unprotectedValue: 40,
    protectedValue: 80,
    indicatorUnit: '%',
    benefitDescription: ''
  });

  // AI Recommendation simulation state
  const [aiAnalyzing, setAiAnalyzing] = useState<boolean>(false);
  const [aiReport, setAiReport] = useState<any | null>(null);

  // Determine current bottleneck step for AI context
  const getBottleneckText = (): { id: string; name: string } => {
    // Basic calculation of worst conversion rate step
    const steps = [
      { id: 'design', name: 'Estrutura Inicial' },
      { id: 'engraving', name: 'Personalização & Gravação' },
      { id: 'cart', name: 'Sacola de Compras' },
      { id: 'checkout', name: 'Checkout Seguro' }
    ];
    
    // Find highest dropout step from simulated funnel counters
    let worstStep = steps[2]; // Default Sacola
    let maxDropoutCount = 0;
    
    funnelSteps.forEach((step) => {
      if (step.simulatedDropouts > maxDropoutCount && step.id !== 'success') {
        maxDropoutCount = step.simulatedDropouts;
        const matched = steps.find(s => s.id === step.id);
        if (matched) worstStep = matched;
      }
    });

    return worstStep;
  };

  const bottleneck = getBottleneckText();

  // Run simulated AI optimization suggestions
  const generateAISuggestion = () => {
    setAiAnalyzing(true);
    setAiReport(null);

    setTimeout(() => {
      // Craft high-level bespoke recommendations depending on the current worst performing step
      let advice = {
        title: '',
        kpi: '',
        current: 0,
        target: 0,
        cause: '',
        urgency: 'ALTA' as 'BAIXA' | 'MÉDIA' | 'ALTA' | 'CRÍTICA',
        steps: [] as string[],
        planToCreate: null as ActionPlan | null
      };

      if (bottleneck.id === 'design') {
        advice = {
          title: 'Otimização de Decisão Cromática Avançada',
          kpi: 'Hesitação no Seletor de Base',
          current: 12,
          target: 4,
          cause: 'Sobrecarga estética de 4 metais sob o mesmo arranjo e ausência de simulação de iluminação real de estúdio na foto.',
          urgency: 'MÉDIA',
          steps: [
            'Implementar sistema de brilho dinâmico integrado que realça o ouro de acordo com o movimento do cursor.',
            'Disponibilizar fotos de peças vestidas no corpo (Lifestyle) para ancorar o valor intrínseco do Ouro 18k.',
            'Preencher por padrão o metal "Ouro Amarelo 18k", que possui 68% de aceitação histórica nas joalherias.'
          ],
          planToCreate: {
            id: 'ai_plan_metals_lifestyle',
            title: 'Lifestyle & Iluminação Real no Metal',
            description: 'Substituição das visualizações abstratas de metal por fotos ambientadas de estúdio com modelo real para diminuir a hesitação.',
            stage: 'design',
            indicatorName: 'Tempo Médio na Escolha do Metal',
            indicatorUnit: 'min',
            unprotectedValue: 3.5,
            protectedValue: 1.8,
            targetValue: 1.5,
            status: 'inactive',
            benefitDescription: 'Reduz o tempo de hesitação em 48% e ancora valor logo no primeiro contato.'
          }
        };
      } else if (bottleneck.id === 'engraving') {
        advice = {
          title: 'Sistema Antiesquecimento de Monogramas Inteligente',
          kpi: 'Taxa de Abandono por Medo de Gravação Permanente',
          current: 48,
          target: 18,
          cause: 'O comprador deseja personalizar o anel, mas paralisa por medo de errar a frase ou data definitiva com lasers definitivos.',
          urgency: 'ALTA',
          steps: [
            'Oferecer templates prontos de frases românticas, datas comemorativas clássicas e números romanos.',
            'Adicionar um aviso explicativo: "Nossa equipe revisará todas as gravuras por e-mail antes do corte oficial de fundição".',
            'Exibir fotos reais de um anel gravado na parte interna para validar o tamanho legível.'
          ],
          planToCreate: {
            id: 'ai_plan_prompt_helper',
            title: 'Templates Clássicos & Revisão GIA',
            description: 'Sugestões automatizadas de gravação romântica para agilizar a personalização interna sem medo de erro duradouro.',
            stage: 'engraving',
            indicatorName: 'Conversão na Categoria Gravuras',
            indicatorUnit: '%',
            unprotectedValue: 52,
            protectedValue: 79,
            targetValue: 85,
            status: 'inactive',
            benefitDescription: 'Traz segurança extrema eliminando o travamento decisório de criar a palavra perfeita.'
          }
        };
      } else if (bottleneck.id === 'cart') {
        advice = {
          title: 'Incentivo de Caixa de Joias Premium Ativa',
          kpi: 'Taxa de Inércia sobre Itens Salvos no Carrinho',
          current: 58,
          target: 24,
          cause: 'O cliente adiciona a joia no carrinho apenas para guardar o link, ou desiste devido ao impacto do valor de taxas adicionais.',
          urgency: 'ALTA',
          steps: [
            'Habilitar gatilho de saída com oferta do Estojo Italiano Forrado a Couro Inteiramente Grátis (economia de R$ 150).',
            'Inserir contador de tempo regressivo de "sacola reservada" por 10 minutos para desencadear estímulo de urgência.',
            'Garantir frete internacional expresso como bônus vitalício de finalização imediata.'
          ],
          planToCreate: {
            id: 'ai_plan_pouch_bonus',
            title: 'Estojo Especial Cortesia na Sacola',
            description: 'Inclusão do clássico estojo aveludado italiano como presente surpresa de urgência para fechar o pedido na sacola.',
            stage: 'cart',
            indicatorName: 'Taxa de Abandono da Sacola',
            indicatorUnit: '%',
            unprotectedValue: 58,
            protectedValue: 28,
            targetValue: 20,
            status: 'inactive',
            benefitDescription: 'Aumenta a urgência e adiciona R$ 150 de valor direto percebido sem queimar o preço base da joia.'
          }
        };
      } else {
        advice = {
          title: 'Selo Multigarantias de Luxo Transparente',
          kpi: 'Atrito de Preço Alto no Checkout de Pix',
          current: 45,
          target: 15,
          cause: 'Falta de credibilidade visual explícita de alto nível ao requerer transferência imediata de alto ticket (R$ 3.000+).',
          urgency: 'CRÍTICA',
          steps: [
            'Posicionar em destaque o Selo de Autenticidade do Metal com Garantia Permanente da Joalheria.',
            'Garantir ao vivo atendimento por consultor certificado GIA em até 2 minutos no whatsapp caso ocorra limite bancário.',
            'Expor apólice de seguro de transporte em parceria com seguradoras registradas.'
          ],
          planToCreate: {
            id: 'ai_plan_gia_guarantees',
            title: 'Auditoria de Peso & Apólice de Seguro',
            description: 'Divulgação explícita das apólices de seguro de transporte e certificações de peso reais ao lado do Pix do checkout.',
            stage: 'checkout',
            indicatorName: 'Conversão Limiar do Pix',
            indicatorUnit: '%',
            unprotectedValue: 45,
            protectedValue: 80,
            targetValue: 85,
            status: 'inactive',
            benefitDescription: 'Transmite o padrão de segurança característico das maiores marcas de alta joalheria globais.'
          }
        };
      }

      setAiReport(advice);
      setAiAnalyzing(false);
      addSimulationLog('action_trigger', 'Análise de Inteligência Artificial Concluída', `O advisor avaliou o gargalo em "${bottleneck.name}" e gerou o plano com sucesso.`);
    }, 1500);
  };

  const handleApplyAiPlan = () => {
    if (aiReport && aiReport.planToCreate) {
      onCreatePlan(aiReport.planToCreate);
      addSimulationLog('recovery', 'Plano da IA Injetado no Painel!', `O plano "${aiReport.planToCreate.title}" foi implementado como uma opção ativável de conversão.`);
      setShowCreateForm(false);
      setAiReport(null);
    }
  };

  const submitCustomPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlan.title || !newPlan.description) return;

    const plan: ActionPlan = {
      id: `plan_custom_${Date.now()}`,
      title: newPlan.title,
      description: newPlan.description,
      stage: newPlan.stage as any,
      indicatorName: newPlan.indicatorName || 'Taxa de Retenção',
      indicatorUnit: newPlan.indicatorUnit as any || '%',
      targetValue: newPlan.targetValue || 80,
      unprotectedValue: newPlan.unprotectedValue || 35,
      protectedValue: newPlan.protectedValue || 75,
      status: 'inactive',
      benefitDescription: newPlan.benefitDescription || 'Melhoria na jornada geral da loja'
    };

    onCreatePlan(plan);
    addSimulationLog('recovery', 'Plano de Ação Manual Adicionado', `O comerciante estruturou o plano "${plan.title}" contra desistências.`);
    
    // Reset form
    setNewPlan({
      title: '',
      description: '',
      stage: 'design',
      indicatorName: 'Taxa de Retenção',
      targetValue: 85,
      unprotectedValue: 40,
      protectedValue: 80,
      indicatorUnit: '%',
      benefitDescription: ''
    });
    setShowCreateForm(false);
  };

  return (
    <div id="action-plan-manager" className="space-y-6">
      
      {/* Introduction text & Header controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-gray-205 gap-4">
        <div>
          <h3 id="plan-manager-title" className="font-serif text-lg font-bold text-gray-800 tracking-wider flex items-center gap-2">
            <Target className="text-[#D4AF37] w-4.5 h-4.5" /> Gerenciamento dos Planos de Ação & Indicadores
          </h3>
          <p className="text-gray-500 text-xs mt-1">
            Compare o nível de vazão dos indicadores (KPIs). Ligue os planos defensivos para aumentar o desempenho geral da joalheria.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            id="btn-revert-plans"
            onClick={onResetPlans}
            className="px-2.5 py-1.5 bg-white text-gray-650 border border-gray-200 hover:bg-gray-50 rounded text-xs font-mono flex items-center gap-1.5 transition-all shadow-sm"
          >
            <RotateCcw className="w-3 h-3" />
            Restaurar Originais
          </button>
          
          <button
            id="btn-create-custom-form"
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-3 py-1.5 bg-[#141414] text-white hover:bg-stone-800 rounded text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            {showCreateForm ? 'Fechar Cadastro' : 'Cadastrar Plano'}
          </button>
        </div>
      </div>

      {/* Dynamic Creation Drawer / Form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div 
            id="plan-form-container"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-white border border-gray-200 rounded p-4 overflow-hidden shadow-sm"
          >
            <form onSubmit={submitCustomPlan} className="space-y-4">
              <h4 className="font-serif text-xs font-bold text-[#141414] uppercase tracking-wider">Novo Plano de Contenção & Indicador KPI</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6 space-y-1">
                  <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Título da Iniciativa</label>
                  <input
                    id="form-title"
                    type="text"
                    required
                    value={newPlan.title}
                    onChange={(e) => setNewPlan({ ...newPlan, title: e.target.value })}
                    placeholder="Ex: Alerta Exclusivo WhatsApp Concierge"
                    className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>

                <div className="md:col-span-3 space-y-1">
                  <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Passo Alvo de Desistência</label>
                  <select
                    id="form-stage"
                    value={newPlan.stage}
                    onChange={(e) => setNewPlan({ ...newPlan, stage: e.target.value as any })}
                    className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37] bg-none"
                  >
                    <option value="design">Estrutura Inicial (Passo 1)</option>
                    <option value="engraving">Personalização & Gravação (Passo 2)</option>
                    <option value="cart">Sacola de Compras (Passo 3)</option>
                    <option value="checkout">Checkout Seguro (Passo 4)</option>
                  </select>
                </div>

                <div className="md:col-span-3 space-y-1">
                  <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Nome do Indicador (KPI)</label>
                  <input
                    id="form-kpi-name"
                    type="text"
                    required
                    value={newPlan.indicatorName}
                    onChange={(e) => setNewPlan({ ...newPlan, indicatorName: e.target.value })}
                    placeholder="Ex: Abandono no Carrinho"
                    className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Descrição da Ação</label>
                <textarea
                  id="form-desc"
                  required
                  rows={2}
                  value={newPlan.description}
                  onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                  placeholder="Descreva em detalhes a tática antiprecipitação ou incentivo oferecido ao usuário..."
                  className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Métrica com Ação Inativa</label>
                  <input
                    id="form-val-unprotect"
                    type="number"
                    value={newPlan.unprotectedValue}
                    onChange={(e) => setNewPlan({ ...newPlan, unprotectedValue: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Métrica Esperada Ativa</label>
                  <input
                    id="form-val-protect"
                    type="number"
                    value={newPlan.protectedValue}
                    onChange={(e) => setNewPlan({ ...newPlan, protectedValue: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Meta do Indicador (Alvo)</label>
                  <input
                    id="form-val-target"
                    type="number"
                    value={newPlan.targetValue}
                    onChange={(e) => setNewPlan({ ...newPlan, targetValue: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Unidade de Medida</label>
                  <select
                    id="form-unit"
                    value={newPlan.indicatorUnit}
                    onChange={(e) => setNewPlan({ ...newPlan, indicatorUnit: e.target.value as any })}
                    className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:ring-1 focus:ring-[#D4AF37]"
                  >
                    <option value="%">Porcentagem (%)</option>
                    <option value="min">Tempo (minutos)</option>
                    <option value="contas">Ocorrências (un)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Descrição do Benefício Comercial</label>
                <input
                  id="form-benefit"
                  type="text"
                  value={newPlan.benefitDescription}
                  onChange={(e) => setNewPlan({ ...newPlan, benefitDescription: e.target.value })}
                  placeholder="Ex: Poupa mais de R$ 10.000 em checkout perdidos mensalmente."
                  className="w-full px-3 py-2 bg-white text-xs border border-gray-200 rounded focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>

              <button
                id="btn-save-plan"
                type="submit"
                className="px-4 py-2 bg-[#D4AF37] text-stone-950 hover:bg-[#c39f2d] font-bold text-xs rounded shadow transition-all uppercase tracking-wide"
              >
                Cadastrar Iniciativa Antiprecipitação
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Interactive Plans List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center mb-1">
            <h4 className="text-xs uppercase font-bold text-gray-400 tracking-wider">Planos e Indicadores Ativos</h4>
            <span className="text-[10px] text-gray-500 font-sans">Dispare o interruptor para ligar a proteção</span>
          </div>

          <div className="grid grid-cols-1 gap-4.5">
            {actionPlans.map((plan) => {
              const itemActive = plan.status === 'active';
              
              // Determine if target value is met based on active status
              const currentValue = itemActive ? plan.protectedValue : plan.unprotectedValue;
              const unitSymbol = plan.indicatorUnit;
              
              // In some indicators (e.g. abandonment rate or time), lower is better! Correct target comparison
              const isLowerBetter = plan.indicatorName.toLowerCase().includes('abandono') || plan.indicatorName.toLowerCase().includes('hesitação') || plan.indicatorName.toLowerCase().includes('tempo');
              const isTargetReached = isLowerBetter 
                ? (currentValue <= plan.targetValue)
                : (currentValue >= plan.targetValue);

              // Percentage of current value relative to target
              const progressPercentage = Math.min(100, Math.round((currentValue / plan.targetValue) * 100));

              return (
                <div 
                  key={plan.id}
                  id={`plan-card-${plan.id}`}
                  className={`border rounded p-4 bg-white transition-all relative overflow-hidden ${
                    itemActive 
                      ? 'border-[#D4AF37] shadow-sm' 
                      : 'border-gray-200 shadow-xs'
                  }`}
                >
                  {/* Small tag matching stage color */}
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div>
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider bg-gray-50 text-stone-500 px-2 py-0.5 rounded border border-gray-205">
                        {plan.stage === 'design' && 'Fase 1: Configuração'}
                        {plan.stage === 'engraving' && 'Fase 2: Gravação'}
                        {plan.stage === 'cart' && 'Fase 3: Sacola de Compra'}
                        {plan.stage === 'checkout' && 'Fase 4: Finalização'}
                      </span>
                      <h5 className="font-serif text-base font-bold text-[#141414] mt-1.5">{plan.title}</h5>
                    </div>

                    {/* Master Switch */}
                    <button
                      id={`switch-plan-${plan.id}`}
                      onClick={() => onTogglePlan(plan.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[10px] font-sans font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        itemActive
                          ? 'bg-[#D4AF37] text-stone-950 hover:bg-[#c39f2d]'
                          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                      }`}
                    >
                      <Power className="w-3 h-3" />
                      <span>{itemActive ? 'ATIVADO' : 'DESATIVADO'}</span>
                    </button>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed mb-4">{plan.description}</p>

                  {/* Dashboard Indicator Block for this plan */}
                  <div className="bg-gray-50 border border-gray-200/60 rounded p-3.5 space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-gray-400 block tracking-wider">Indicador de Sucesso (KPI):</span>
                        <strong className="text-xs text-stone-800 font-sans">{plan.indicatorName}</strong>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-[9px] text-gray-400 block tracking-wider uppercase font-bold mb-0.5">Métrica:</span>
                        {isTargetReached ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 text-[10px] font-bold rounded border border-green-200">
                            <Award className="w-3 h-3" /> Meta Atingida
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-650 text-[10px] font-bold rounded border border-red-200">
                            Abaixo da Meta
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Visual Progress Bar comparing Current, Target */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-sans">
                        <span className="text-gray-500">Atual: <strong className={itemActive ? 'text-emerald-650 font-bold' : 'text-stone-700 font-bold'}>{currentValue}{unitSymbol}</strong></span>
                        <span className="text-gray-500">Meta Desejada: <strong className="text-stone-700 font-bold">{plan.targetValue}{unitSymbol}</strong></span>
                      </div>
                      
                      <div className="w-full bg-gray-250 h-1.5 rounded-full overflow-hidden relative">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${isTargetReached ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Commercial Outcome details */}
                    <div className="pt-2 border-t border-gray-200 text-[10px] text-gray-505 font-sans flex justify-between">
                      <span className="italic">Reflexo Comercial: {plan.benefitDescription}</span>
                      <span className="font-bold uppercase text-[9px] tracking-wide text-gray-400">
                        {itemActive ? 'OTIMIZANDO AGORA' : 'INÉRCIA'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: AI Strategic Advisor (Gemini integration representation) */}
        <div id="ai-advisor-column" className="lg:col-span-4 space-y-4">
          <div className="bg-[#141414] text-white border border-gray-800 rounded p-5 shadow-xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-2xl"></div>
            
            <div className="flex items-center gap-2 pb-4 border-b border-gray-800 mb-4">
              <Sparkles className="w-4 h-4 text-[#D4AF37] animate-pulse" />
              <div>
                <h4 id="advisor-hub-title" className="font-serif text-xs font-bold text-[#D4AF37] uppercase tracking-wider leading-none">Gemini Advisor</h4>
                <p className="text-[9px] text-gray-505 font-mono mt-1">SISTEMA INTEGRADO DE INSIGHTS DA JOALHERIA</p>
              </div>
            </div>

            <p className="text-[11px] text-gray-300 leading-relaxed mb-4">
              Clique para fazer uma auditoria baseada no <strong>gargalo do funil atual</strong>. A inteligência irá propor uma tática com KPIs personalizados e criará o plano de contenção.
            </p>

            <button
              id="btn-trigger-ai"
              disabled={aiAnalyzing}
              onClick={generateAISuggestion}
              className="w-full py-2.5 bg-[#D4AF37] hover:bg-[#e4bd3e] text-stone-950 font-bold rounded text-xs shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer uppercase tracking-wider text-[11px]"
            >
              {aiAnalyzing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Analisando gargalos de comportamento...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Auditar Ponto de Perda</span>
                </>
              )}
            </button>

            {/* Simulated AI Result Container */}
            <AnimatePresence>
              {aiReport && (
                <motion.div 
                  id="ai-report-layout"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="mt-5 pt-4 border-t border-gray-800 space-y-4 text-xs animate-fade-in"
                >
                  <div className="bg-black/30 border border-gray-800 rounded p-3">
                    <span className="text-[9px] font-sans font-bold uppercase tracking-wider bg-red-950 text-red-400 border border-red-900/50 px-2 py-0.5 rounded">
                      DIAGNÓSTICO: {aiReport.urgency} URGÊNCIA
                    </span>
                    <h5 className="font-serif font-bold text-[#D4AF37] mt-2.5 text-xs uppercase tracking-wider leading-snug">{aiReport.title}</h5>
                    <p className="text-gray-400 text-[11px] mt-1 leading-relaxed">
                      <strong>Causa Raiz:</strong> {aiReport.cause}
                    </p>
                  </div>

                  {/* Recommendation measures */}
                  <div className="space-y-1.5">
                    <p className="text-[9px] font-sans font-bold text-gray-400 uppercase tracking-widest">Ações Propostas Pela Consultoria GIA:</p>
                    {aiReport.steps.map((step: string, sidx: number) => (
                      <div key={sidx} className="flex items-start gap-2 text-[11px] text-gray-300">
                        <span className="text-[#D4AF37] font-bold mt-0.5">▪</span>
                        <p className="leading-tight">{step}</p>
                      </div>
                    ))}
                  </div>

                  {/* Indicator Target projection */}
                  <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/25 rounded p-3">
                    <p className="text-[9px] font-sans font-bold text-[#D4AF37] uppercase tracking-widest">Projeção do Novo Indicador:</p>
                    <p className="text-gray-255 mt-1 font-semibold">{aiReport.kpi}</p>
                    <div className="flex justify-between text-[10px] text-gray-400 mt-2">
                      <span>Atual: {aiReport.current}%</span>
                      <span className="text-[#D4AF37] font-semibold">Meta Projetada: {aiReport.target}%</span>
                    </div>
                  </div>

                  <button
                    id="btn-inject-ai-plan"
                    onClick={handleApplyAiPlan}
                    className="w-full py-2 bg-white hover:bg-gray-100 text-stone-950 font-bold rounded text-xs transition-all flex items-center justify-center gap-1 uppercase tracking-wide cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Instalar Iniciativa no Painel
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Educational Framework card */}
          <div className="bg-white border border-gray-200 rounded p-4 shadow-sm">
            <h5 className="font-serif font-bold text-gray-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#D4AF37]" /> Metodologia de Retenção
            </h5>
            <p className="text-[11px] text-gray-500 leading-relaxed mt-2.5">
              Nossa abordagem apoia-se no método de <strong>Micro-Incentivo por Hesitação Dinâmica (MHD)</strong>. Em vez de incomodar o usuário com spam genérico, apresentamos garantias premium e descontos compensatórios no momento exato em que a tomada de decisão vacila.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
