import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ScenarioConfig, ImpactResult, ChatMessage, SimStatus, IngredientConfig, ScenarioConstraints, InsightReport, SimulationLogEntry } from '@/types';
import { runSimulation } from './simulation';
import { SCENARIO_PRESETS } from './constants';

interface SimulationStore {
  // Scenarios
  scenarioA: ScenarioConfig;
  scenarioB: ScenarioConfig;
  comparing: boolean;
  simStatus: SimStatus;
  resultA: ImpactResult | null;
  resultB: ImpactResult | null;

  // UI
  leftPanelOpen: boolean;
  darkMode: boolean;
  selectedIngredientId: string | null;
  showInsights: boolean;

  // Crisis mode
  crisisMode: boolean;
  activeCrisisId: string | null;

  // Insight report modal
  insightReport: InsightReport | null;
  showInsightModal: boolean;

  // Simulation history log (persisted to localStorage)
  simulationLog: SimulationLogEntry[];

  // Chat
  messages: ChatMessage[];
  chatTab: 'assistant' | 'history';

  // Actions
  setScenarioA: (config: ScenarioConfig) => void;
  setScenarioB: (config: ScenarioConfig) => void;
  addIngredientA: (config: IngredientConfig) => void;
  addIngredientB: (config: IngredientConfig) => void;
  removeIngredientA: (index: number) => void;
  removeIngredientB: (index: number) => void;
  updateIngredientA: (index: number, config: Partial<IngredientConfig>) => void;
  updateIngredientB: (index: number, config: Partial<IngredientConfig>) => void;
  setConstraintsA: (constraints: Partial<ScenarioConstraints>) => void;
  setConstraintsB: (constraints: Partial<ScenarioConstraints>) => void;
  applyPresetA: (presetId: string) => void;
  applyPresetB: (presetId: string) => void;
  toggleCompare: () => void;
  runSim: () => void;
  resetSim: () => void;
  setLeftPanelOpen: (open: boolean) => void;
  toggleDarkMode: () => void;
  setSelectedIngredient: (id: string | null) => void;
  toggleInsights: () => void;
  addMessage: (msg: ChatMessage) => void;
  setChatTab: (tab: 'assistant' | 'history') => void;
  // Crisis actions
  toggleCrisisMode: () => void;
  activateCrisis: (feedItemId: string) => void;
  // Insight report actions
  setInsightReport: (report: InsightReport | null) => void;
  toggleInsightModal: () => void;
  // Simulation log actions
  pushSimLog: (entry: SimulationLogEntry) => void;
  clearSimLog: () => void;
  restoreScenario: (entry: SimulationLogEntry) => void;
}

const defaultScenarioA: ScenarioConfig = {
  ingredients: [
    { ingredientId: 'sugar-br', changeType: 'reduce', shiftPercent: 10 },
  ],
  constraints: {},
  activePresetId: null,
};

const defaultScenarioB: ScenarioConfig = {
  ingredients: [
    { ingredientId: 'sugar-br', changeType: 'reduce', shiftPercent: 15 },
  ],
  constraints: {},
  activePresetId: null,
};

const initialMessages: ChatMessage[] = [
  {
    id: '1',
    role: 'assistant',
    content: "I've detected a **critical sugar supply risk** from the Brazilian drought and pre-loaded it into the simulator. The risk score is 82/100 with São Paulo yields down 18–22%. What would you like to explore?",
    timestamp: new Date('2026-02-28T11:57:00'),
  },
];

export const useStore = create<SimulationStore>()(
  persist(
    (set, get) => ({
      scenarioA: defaultScenarioA,
      scenarioB: defaultScenarioB,
      comparing: false,
      simStatus: 'idle',
      resultA: null,
      resultB: null,
      leftPanelOpen: false,
      darkMode: false,
      selectedIngredientId: null,
      showInsights: false,
      crisisMode: false,
      activeCrisisId: null,
      insightReport: null,
      showInsightModal: false,
      simulationLog: [],
      messages: initialMessages,
      chatTab: 'assistant',

      setScenarioA: (config) => set({ scenarioA: config }),
      setScenarioB: (config) => set({ scenarioB: config }),

      addIngredientA: (config) => set((state) => ({
        scenarioA: { ...state.scenarioA, ingredients: [...state.scenarioA.ingredients, config], activePresetId: null },
      })),
      addIngredientB: (config) => set((state) => ({
        scenarioB: { ...state.scenarioB, ingredients: [...state.scenarioB.ingredients, config], activePresetId: null },
      })),

      removeIngredientA: (index) => set((state) => ({
        scenarioA: { ...state.scenarioA, ingredients: state.scenarioA.ingredients.filter((_, i) => i !== index), activePresetId: null },
      })),
      removeIngredientB: (index) => set((state) => ({
        scenarioB: { ...state.scenarioB, ingredients: state.scenarioB.ingredients.filter((_, i) => i !== index), activePresetId: null },
      })),

      updateIngredientA: (index, config) => set((state) => ({
        scenarioA: {
          ...state.scenarioA,
          ingredients: state.scenarioA.ingredients.map((c, i) => i === index ? { ...c, ...config } : c),
          activePresetId: null,
        },
      })),
      updateIngredientB: (index, config) => set((state) => ({
        scenarioB: {
          ...state.scenarioB,
          ingredients: state.scenarioB.ingredients.map((c, i) => i === index ? { ...c, ...config } : c),
          activePresetId: null,
        },
      })),

      setConstraintsA: (constraints) => set((state) => ({
        scenarioA: {
          ...state.scenarioA,
          constraints: { ...state.scenarioA.constraints, ...constraints },
        },
      })),
      setConstraintsB: (constraints) => set((state) => ({
        scenarioB: {
          ...state.scenarioB,
          constraints: { ...state.scenarioB.constraints, ...constraints },
        },
      })),

      applyPresetA: (presetId) => {
        const preset = SCENARIO_PRESETS.find(p => p.id === presetId);
        if (!preset) return;
        set({
          scenarioA: {
            ingredients: preset.config.map(c => ({ ...c })),
            constraints: preset.constraints ? { ...preset.constraints } : {},
            activePresetId: presetId,
          },
        });
      },
      applyPresetB: (presetId) => {
        const preset = SCENARIO_PRESETS.find(p => p.id === presetId);
        if (!preset) return;
        set({
          scenarioB: {
            ingredients: preset.config.map(c => ({ ...c })),
            constraints: preset.constraints ? { ...preset.constraints } : {},
            activePresetId: presetId,
          },
        });
      },

      toggleCompare: () => set((state) => ({ comparing: !state.comparing })),

      runSim: () => {
        set({ simStatus: 'running' });

        setTimeout(() => {
          const state = get();
          const resultA = runSimulation(state.scenarioA);
          const resultB = state.comparing ? runSimulation(state.scenarioB) : null;

          // Push to simulation log
          const entry: SimulationLogEntry = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            label: state.scenarioA.activePresetId
              ? (SCENARIO_PRESETS.find(p => p.id === state.scenarioA.activePresetId)?.name ?? 'Custom Scenario')
              : `${state.scenarioA.ingredients.map(i => i.ingredientId).join(' + ')} — ${state.scenarioA.ingredients[0]?.changeType ?? 'reduce'}`,
            configA: state.scenarioA,
            resultA,
            configB: state.comparing ? state.scenarioB : undefined,
            resultB: resultB ?? undefined,
          };

          set((prev) => ({
            simStatus: 'complete',
            resultA,
            resultB,
            leftPanelOpen: true,
            simulationLog: [entry, ...prev.simulationLog].slice(0, 20), // keep last 20
          }));
        }, 1200);
      },

      resetSim: () => set({
        simStatus: 'idle',
        resultA: null,
        resultB: null,
        leftPanelOpen: false,
        scenarioA: defaultScenarioA,
        scenarioB: defaultScenarioB,
        insightReport: null,
        showInsightModal: false,
      }),

      setLeftPanelOpen: (open) => set({ leftPanelOpen: open }),
      toggleDarkMode: () => set((state) => {
        const newDark = !state.darkMode;
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', newDark);
        }
        return { darkMode: newDark };
      }),

      setSelectedIngredient: (id) => set({ selectedIngredientId: id }),
      toggleInsights: () => set((state) => ({ showInsights: !state.showInsights })),
      addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
      setChatTab: (tab) => set({ chatTab: tab }),

      toggleCrisisMode: () => set((state) => ({
        crisisMode: !state.crisisMode,
        activeCrisisId: state.crisisMode ? null : state.activeCrisisId,
      })),

      activateCrisis: (feedItemId) => set({
        crisisMode: true,
        activeCrisisId: feedItemId,
      }),

      setInsightReport: (report) => set({ insightReport: report }),
      toggleInsightModal: () => set((state) => ({ showInsightModal: !state.showInsightModal })),

      pushSimLog: (entry) => set((state) => ({
        simulationLog: [entry, ...state.simulationLog].slice(0, 20),
      })),
      clearSimLog: () => set({ simulationLog: [] }),

      restoreScenario: (entry) => set({
        scenarioA: entry.configA,
        scenarioB: entry.configB ?? defaultScenarioB,
        resultA: entry.resultA,
        resultB: entry.resultB ?? null,
        comparing: !!entry.configB,
        simStatus: 'complete',
        leftPanelOpen: true,
        insightReport: entry.insightSummary
          ? { executiveAction: entry.insightSummary, justification: '', tradeoffs: '', commitmentAlignment: '', sources: '', confidence: 85 }
          : null,
      }),
    }),
    {
      name: 'butterfly-effect-store',
      storage: createJSONStorage(() => (typeof window !== 'undefined' ? localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} })),
      partialize: (state) => ({
        simulationLog: state.simulationLog,
        darkMode: state.darkMode,
      }),
    }
  )
);


