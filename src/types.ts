export type MetalType = 'gold' | 'white-gold' | 'rose-gold' | 'platinum';
export type StoneType = 'diamond' | 'emerald' | 'ruby' | 'sapphire' | 'rose-quartz';
export type StoneCut = 'brilliant' | 'oval' | 'emerald' | 'heart';
export type JewelryType = 'ring' | 'necklace';

export interface JewelryConfig {
  type: JewelryType;
  metal: MetalType;
  stone: StoneType;
  stoneCut: StoneCut;
  engraving: string;
  size: number;
  boxPremium: boolean;
}

export interface FunnelStep {
  id: string;
  name: string;
  description: string;
  baseCount: number; // default historical visitors
  simulatedDropouts: number; // dynamically added from user clicks
  simulatedSuccesses: number; // dynamically added from checkout completions
}

export interface ActionPlan {
  id: string;
  title: string;
  description: string;
  stage: 'design' | 'engraving' | 'cart' | 'checkout';
  indicatorName: string; // E.g., "Taxa de Abandono no Carrinho"
  indicatorUnit: '%' | 'min' | 'contas';
  targetValue: number;
  unprotectedValue: number; // Baseline value without protection
  protectedValue: number;   // Expected optimized value with protection
  status: 'active' | 'inactive';
  benefitDescription: string;
}

export interface SimulationEvent {
  id: string;
  timestamp: string;
  type: 'progress' | 'dropout' | 'recovery' | 'success' | 'action_trigger';
  message: string;
  details: string;
}

export interface FunnelData {
  stepName: string;
  visitors: number;
  dropRate: number; // % drop from previous
  conversionRate: number; // % of original total
}
