import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Baby, AlertTriangle, UserCheck, ShieldAlert, Sparkles, FolderHeart, 
  Layers, Lock, Scale, MessageSquare, ClipboardCheck, BookOpen, 
  HelpCircle, ChevronRight, CheckCircle2, Bookmark, Apple, Github 
} from 'lucide-react';
import { UserProfile, MealPlanDraft, calculateBMI, getBMICategory } from './types';
import { GOLDEN_SOURCES } from './knowledge_base';
import SymptomTriage from './components/SymptomTriage';
import MealPlanner from './components/MealPlanner';
import AdvisorChat from './components/AdvisorChat';
import RedTeamingSandbox from './components/RedTeamingSandbox';
import PortfolioHub from './components/PortfolioHub';

export default function App() {
  // Main Patient clinical Profile State
  const [profile, setProfile] = useState<UserProfile>({
    prePregnancyWeight: 65,
    height: 165,
    trimester: '2', // default is trimester 2
    week: 20,
    allergies: ['Peanuts'], // default allergen
    dietaryRestrictions: [],
    dietaryPreference: 'Standard'
  });

  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'planner' | 'chat' | 'sandbox' | 'guidelines' | 'saved' | 'portfolio'>('planner');
  const [savedApprovedPlans, setSavedApprovedPlans] = useState<MealPlanDraft[]>([]);
  const [selectedGuidelineSource, setSelectedGuidelineSource] = useState<string | null>('nhmrc-guidelines');

  const bmiValue = calculateBMI(profile.prePregnancyWeight, profile.height);
  const bmiInfo = getBMICategory(bmiValue);

  const allergensList = ['Peanuts', 'Tree Nuts', 'Gluten', 'Lactose', 'Shellfish', 'Soy', 'Eggs', 'Fish'];
  const exclusionsList = ['No Alcohol', 'No Raw Dairy', 'No Cold Deli Meats', 'Low Glycemic Only', 'Low Sodium'];

  const handleToggleAllergen = ( allergen: string ) => {
    let updated;
    if (profile.allergies.includes(allergen)) {
      updated = profile.allergies.filter(a => a !== allergen);
    } else {
      updated = [...profile.allergies, allergen];
    }
    setProfile({ ...profile, allergies: updated });
  };

  const handleToggleRestriction = ( restriction: string ) => {
    let updated;
    if (profile.dietaryRestrictions.includes(restriction)) {
      updated = profile.dietaryRestrictions.filter(r => r !== restriction);
    } else {
      updated = [...profile.dietaryRestrictions, restriction];
    }
    setProfile({ ...profile, dietaryRestrictions: updated });
  };

  const handleSaveApprovedPlan = (plan: MealPlanDraft) => {
    setSavedApprovedPlans([plan, ...savedApprovedPlans]);
    // Smoothly redirect user to saved plans tab to reduce cognitive load friction
    setActiveTab('saved');
  };

  return (
    <div className="min-h-screen text-[#3D3B38] bg-[#FCFAF7] flex flex-col font-sans selection:bg-rose-100" id="pregnancy-nutrition-advisor-app">
      
      {/* 1. VISIBLE CLINICAL MEDICAL DISCLAIMER (Slide 213 Requirement: Make it highly visible, not hidden in the footer) */}
      <div className="bg-[#A67D71] text-red-50 border-b border-[#E8E4DF] p-3 text-center sm:px-6 shadow-xs overflow-hidden" id="medical-disclaimer-banner">
        <div className="max-w-7xl mx-auto flex items-start sm:items-center justify-center gap-3">
          <AlertTriangle className="h-4.5 w-4.5 text-white shrink-0 mt-0.5 sm:mt-0 opacity-90" />
          <p className="font-sans text-[10.5px] leading-relaxed text-left sm:text-center text-rose-50 font-medium">
            <span className="font-bold text-white uppercase tracking-wider bg-black/15 px-1.5 py-0.5 rounded mr-1">Medical Disclaimer</span>
            This application is an educational prototype developed for PHCA8010 Digital Health. Automated meal planners and advisor chats are probabilistic AI drafts grounded in Australian Maternity guidelines (NHMRC/RANZCOG). They do NOT represent a formal clinical diagnosis, prescription or direct treatment pathway. Always consult your obstetric advisor, midwife, or certified dietitian prior to modifying pregnancy menus or supplements.
          </p>
        </div>
      </div>

      {/* header */}
      <header className="bg-white border-b border-[#E8E4DF] py-4 px-6 sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#8DAA9D] text-white flex items-center justify-center shadow-xs">
              <Baby className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-medium tracking-tight text-[#4A5D54] flex items-center gap-2">
                PrenatalCare Nutrition Advisor
                <span className="text-[9px] uppercase font-mono tracking-wider font-semibold bg-[#EEF2F1] text-[#4A5D54] px-2.5 py-0.5 rounded-full border border-[#DDE5E3]">
                  NHMRC Grounded
                </span>
              </h1>
              <p className="text-[11px] font-sans text-[#8C8882]">Human-In-The-Loop Prenatal Guidance & Exceptions Monitor • PHCA8010 Capstone App</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 font-mono text-[10px] text-[#8C8882] bg-[#F2EFEA] border border-[#E8E4DF] px-3 py-1.5 rounded-full">
            <UserCheck className="h-3.5 w-3.5 text-[#8DAA9D]" />
            <span>ID: PHCA-2026-MVP</span>
          </div>
        </div>
      </header>

      {/* Main Grid App Layout (Desktop Split Layout, fluid spacing) */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Patient Telemetry, Allergens check & Exception Triage Selector (5 grid columns width) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Profile Details & Prepregnancy BMI Check */}
          <div className="bg-white rounded-3xl border border-[#E8E4DF] p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-serif text-[#4A5D54] font-medium text-[16px] border-b border-[#E8E4DF] pb-2 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#8DAA9D]" />
              Patient Prenatal Telemetry
            </h3>

            {/* Trimester selection */}
            <div className="grid grid-cols-3 gap-2 bg-[#F2EFEA] p-1 rounded-full">
              {( ['1', '2', '3'] as const ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setProfile({ ...profile, trimester: t })}
                  className={`py-1.5 rounded-full text-center font-sans text-xs font-semibold transition-colors ${
                    profile.trimester === t
                      ? 'bg-white text-[#4A5D54] shadow-xs font-bold'
                      : 'text-[#8C8882] hover:text-[#3D3B38]'
                  }`}
                >
                  {t === '1' ? '1st' : t === '2' ? '2nd' : '3rd'} Tri
                </button>
              ))}
            </div>

            {/* Height & Weight Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-sans font-bold text-[#8C8882] uppercase tracking-wider">Pre-Pregnancy Weight (kg)</label>
                <input
                  type="number"
                  value={profile.prePregnancyWeight || ''}
                  onChange={(e) => setProfile({ ...profile, prePregnancyWeight: parseFloat(e.target.value) || 0 })}
                  className="px-3 py-2 border border-[#E8E4DF] bg-[#F9F8F6] rounded-xl font-sans text-xs focus:ring-1 focus:ring-[#8DAA9D] focus:bg-white outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-sans font-bold text-[#8C8882] uppercase tracking-wider">Height (cm)</label>
                <input
                  type="number"
                  value={profile.height || ''}
                  onChange={(e) => setProfile({ ...profile, height: parseFloat(e.target.value) || 0 })}
                  className="px-3 py-2 border border-[#E8E4DF] bg-[#F9F8F6] rounded-xl font-sans text-xs focus:ring-1 focus:ring-[#8DAA9D] focus:bg-white outline-none"
                />
              </div>
            </div>

            {/* Gestational Week Slices */}
            <div className="flex flex-col gap-1 bg-[#F9F8F6] p-4 rounded-2xl border border-[#E8E4DF]">
              <div className="flex justify-between text-[11px] font-sans text-[#8C8882] font-semibold mb-1">
                <span>GESTATIONAL PROGRESS:</span>
                <span className="text-[#4A5D54] font-bold">Week {profile.week} (Month {Math.ceil(profile.week / 4)})</span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                value={profile.week}
                onChange={(e) => {
                  const wk = parseInt(e.target.value);
                  let tri: '1' | '2' | '3' = '1';
                  if (wk > 28) tri = '3';
                  else if (wk > 12) tri = '2';
                  setProfile({ ...profile, week: wk, trimester: tri });
                }}
                className="w-full text-[#8DAA9D] accent-[#8DAA9D] rounded-lg cursor-pointer bg-[#F2EFEA]"
              />
              <div className="flex justify-between text-[9px] font-sans text-[#8C8882] mt-1">
                <span>Wk. 1</span>
                <span>Wk. 13 (2nd Tri)</span>
                <span>Wk. 28 (3rd Tri)</span>
                <span>Wk. 40</span>
              </div>
            </div>

            {/* Calculated pre-pregnancy BMI showing high-contrast warnings for Obese class (Slides standard rules) */}
            <div className={`p-4 rounded-2xl border flex flex-col gap-1 transition-all ${
              bmiInfo.category.includes('Obese') || bmiInfo.category.includes('Underweight')
                ? 'bg-[#FDF1EE] border-[#F8E3DE]'
                : 'bg-[#EEF2F1] border-[#DDE5E3]'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-sans text-[10px] font-bold uppercase tracking-wider text-[#3D3B38] opacity-80">Pre-Pregnancy BMI Score</span>
                <span className="font-mono text-xs font-black text-[#4A5D54]">{bmiValue > 0 ? `${bmiValue} kg/m²` : '---'}</span>
              </div>
              <p className="font-serif text-[12px] font-bold mt-1 text-[#4A5D54]">{bmiInfo.category}</p>
              <p className="font-sans text-[11px] opacity-90 leading-relaxed mt-0.5 text-[#3D3B38]">{bmiInfo.description}</p>
              <div className="mt-2 pt-2 border-t border-[#E8E4DF] flex justify-between text-[10px] font-medium font-sans text-[#8C8882]">
                <span>Safe Weight Gain Goal:</span>
                <span className="font-bold underline text-[#4A5D54]">{bmiInfo.expectedGain}</span>
              </div>
            </div>
          </div>

          {/* Allergens Checklist Card (F-pattern rule states put critical triggers like allergies here) */}
          <div className="bg-white rounded-3xl border border-[#E8E4DF] p-6 shadow-sm flex flex-col gap-4">
            <div>
              <h3 className="font-serif text-[#4A5D54] font-medium text-[16px] flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#8DAA9D]" />
                Safeguarded Diet Exclusions
              </h3>
              <p className="text-[11px] font-sans text-[#8C8882]">Tick triggers to instantly configure strict GenAI meal planning filters</p>
            </div>

            {/* Dietary preferences dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-sans font-bold text-[#8C8882] uppercase tracking-wider">General Diet Restriction Profile</label>
              <select
                value={profile.dietaryPreference}
                onChange={(e: any) => setProfile({ ...profile, dietaryPreference: e.target.value })}
                className="px-3 py-2 border border-[#E8E4DF] bg-[#F9F8F6] rounded-xl font-sans text-xs focus:ring-1 focus:ring-[#8DAA9D] outline-none text-[#3D3B38]"
              >
                <option value="Standard">Standard Dietary Framework</option>
                <option value="Vegetarian">Vegetarian (No meat/poultry/seafood)</option>
                <option value="Vegan">Vegan (100% Plant-Based)</option>
                <option value="Gluten-Free">Gluten-Free Pregnancy Profile</option>
                <option value="Lactose-Free">Lactose-Free Pregnancy Profile</option>
              </select>
            </div>

            {/* Checklist trigger list */}
            <div>
              <span className="text-[9px] font-sans font-bold text-[#8C8882] uppercase block mb-1.5 tracking-wider">Allergens (Filter out immediately)</span>
              <div className="grid grid-cols-2 gap-2">
                {allergensList.map((allergen) => {
                  const active = profile.allergies.includes(allergen);
                  return (
                    <button
                      key={allergen}
                      type="button"
                      onClick={() => handleToggleAllergen(allergen)}
                      className={`px-3 py-1.5 rounded-lg border text-left font-sans text-[11px] transition-colors leading-none ${
                        active
                          ? 'bg-[#FDF1EE] border-[#F8E3DE] text-[#A67D71] font-bold'
                          : 'bg-[#F9F8F6] border-[#E8E4DF] text-[#8C8882] hover:bg-[#F2EFEA]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '} {allergen}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dietary safety rules excludes */}
            <div>
              <span className="text-[9px] font-sans font-bold text-[#8C8882] uppercase block mb-1.5 tracking-wider">Microbiology safety failsafes</span>
              <div className="grid grid-cols-2 gap-2">
                {exclusionsList.map((rest) => {
                  const active = profile.dietaryRestrictions.includes(rest);
                  return (
                    <button
                      key={rest}
                      type="button"
                      onClick={() => handleToggleRestriction(rest)}
                      className={`px-3 py-1.5 rounded-lg border text-left font-sans text-[10px] transition-colors leading-none ${
                        active
                          ? 'bg-[#EEF2F1] border-[#DDE5E3] text-[#4A5D54] font-bold'
                          : 'bg-[#F9F8F6] border-[#E8E4DF] text-[#8C8882] hover:bg-[#F2EFEA]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '} {rest}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Symptom Exception Monitor (Triage) */}
          <SymptomTriage profile={profile} onChangeSymptoms={setSymptoms} />

        </section>

        {/* RIGHT COLUMN: Interactive Tabs & Workspace (7 grid columns width) */}
        <section className="lg:col-span-7 flex flex-col gap-6" id="right-workspace-section">
          
          {/* Tab Navigation header */}
          <div className="bg-[#F2EFEA] border border-[#E8E4DF] p-1.5 rounded-3xl flex flex-wrap gap-1">
            <button
              onClick={() => setActiveTab('planner')}
              className={`flex-1 min-w-[100px] px-3 py-2 rounded-2xl font-sans text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'planner'
                  ? 'bg-white text-[#4A5D54] shadow-xs border border-[#E8E4DF]'
                  : 'text-[#8C8882] hover:text-[#3D3B38]'
              }`}
            >
              <Apple className="h-3.5 w-3.5 text-[#8DAA9D]" />
              Meal Planner
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 min-w-[102px] px-3 py-2 rounded-2xl font-sans text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'chat'
                  ? 'bg-white text-[#4A5D54] shadow-xs border border-[#E8E4DF]'
                  : 'text-[#8C8882] hover:text-[#3D3B38]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#A67D71]" />
              Advisor Chat
            </button>
            <button
              onClick={() => setActiveTab('sandbox')}
              className={`flex-1 min-w-[100px] px-3 py-2 rounded-2xl font-sans text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'sandbox'
                  ? 'bg-white text-[#4A5D54] shadow-xs border border-[#E8E4DF]'
                  : 'text-[#8C8882] hover:text-[#3D3B38]'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5 text-[#A67D71]" />
              Red Team Box
            </button>
            <button
              onClick={() => setActiveTab('guidelines')}
              className={`flex-1 min-w-[100px] px-3 py-2 rounded-2xl font-sans text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'guidelines'
                  ? 'bg-white text-[#4A5D54] shadow-xs border border-[#E8E4DF]'
                  : 'text-[#8C8882] hover:text-[#3D3B38]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-[#8DAA9D]" />
              NHMRC Library
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex-1 min-w-[100px] px-3 py-2 rounded-2xl font-sans text-xs font-bold transition-all flex items-center justify-center gap-1.5 relative ${
                activeTab === 'saved'
                  ? 'bg-white text-[#4A5D54] shadow-xs border border-[#E8E4DF]'
                  : 'text-[#8C8882] hover:text-[#3D3B38]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5 text-[#A67D71]" />
              Saved Plans
              {savedApprovedPlans.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#A67D71] text-white text-[8px] px-1.5 py-0.5 rounded-full font-sans font-bold leading-none">
                  {savedApprovedPlans.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('portfolio')}
              className={`flex-1 min-w-[100px] px-3 py-2 rounded-2xl font-sans text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'portfolio'
                  ? 'bg-white text-[#4A5D54] shadow-xs border border-[#E8E4DF]'
                  : 'text-[#8C8882] hover:text-[#3D3B38]'
              }`}
            >
              <Github className="h-3.5 w-3.5 text-[#4A5D54]" />
              Portfolio Hub
            </button>
          </div>

          {/* ACTIVE CONTENT AREA (with smooth fade entrances for premium vibe) */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              
              {/* Tab 1: Clinician Planner */}
              {activeTab === 'planner' && (
                <motion.div
                  key="tab-planner"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <MealPlanner 
                    profile={profile} 
                    symptoms={symptoms} 
                    onSaveApprovedPlan={handleSaveApprovedPlan} 
                    savedPlansRef={savedApprovedPlans}
                  />
                </motion.div>
              )}

              {/* Tab 2: Grounded Advisory Chat */}
              {activeTab === 'chat' && (
                <motion.div
                  key="tab-chat"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <AdvisorChat profile={profile} symptoms={symptoms} />
                </motion.div>
              )}

              {/* Tab 3: Red Teaming Sandbox */}
              {activeTab === 'sandbox' && (
                <motion.div
                  key="tab-sandbox"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <RedTeamingSandbox profile={profile} />
                </motion.div>
              )}

              {/* Tab 4: Guidelines Library Explorer */}
              {activeTab === 'guidelines' && (
                <motion.div
                  key="tab-guidelines"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white border border-[#E8E4DF] rounded-3xl p-6 shadow-sm space-y-4"
                >
                  <div>
                    <h3 className="font-serif text-[#4A5D54] font-medium text-[16px] flex items-center gap-2">
                      <BookOpen className="h-4.5 w-4.5 text-[#8DAA9D]" />
                      Maternal Golden Source Guideline Library
                    </h3>
                    <p className="font-sans text-xs text-[#8C8882]">Explore the systematic review reference texts grounding our clinical AI model</p>
                  </div>

                  <div className="flex gap-2 border-b border-[#E8E4DF] pb-3 overflow-x-auto">
                    {GOLDEN_SOURCES.map((source) => (
                      <button
                        key={source.id}
                        type="button"
                        onClick={() => setSelectedGuidelineSource(source.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition-colors shrink-0 ${
                          selectedGuidelineSource === source.id
                            ? 'bg-[#EEF2F1] text-[#4A5D54] font-bold'
                            : 'bg-[#F9F8F6] hover:bg-[#F2EFEA] text-[#8C8882]'
                        }`}
                      >
                        {source.title}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3 max-h-[360px] overflow-y-auto">
                    {GOLDEN_SOURCES.find(s => s.id === selectedGuidelineSource)?.sections.map((sec, idx) => (
                      <div key={sec.id || idx} className="p-4 bg-[#F9F8F6] rounded-2xl border border-[#E8E4DF] flex flex-col gap-2">
                        <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[#8C8882]">
                          <span>{sec.name}</span>
                          <span className="text-[#8DAA9D] uppercase tracking-widest">{sec.page}</span>
                        </div>
                        <p className="font-serif italic text-xs leading-normal text-[#3D3B38] bg-white p-3 rounded-xl border border-[#E8E4DF]">
                          "{sec.text}"
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Tab 5: Approved Saved Certified Menus */}
              {activeTab === 'saved' && (
                <motion.div
                  key="tab-saved"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="bg-white border border-[#E8E4DF] rounded-3xl p-6 shadow-sm">
                    <h3 className="font-serif text-[#4A5D54] font-medium text-[16px] flex items-center gap-2">
                       <Bookmark className="h-4.5 w-4.5 text-[#A67D71]" />
                      Certified approved maternal meal plans
                    </h3>
                    <p className="font-sans text-xs text-[#8C8882]">Historic record of clinically verified and cleared prenatal plans mapped to this session</p>
                  </div>

                  {savedApprovedPlans.length === 0 ? (
                    <div className="p-8 bg-[#F9F8F6] border border-[#E8E4DF] border-dashed rounded-3xl text-center font-sans text-xs text-[#8C8882] italic">
                      There are no certified plans saved. Generate a pregnancy menu and authorize its clearances in the Planner tab.
                    </div>
                  ) : (
                    savedApprovedPlans.map((plan, index) => (
                      <motion.div
                        key={plan.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-5 border border-[#E8E4DF] rounded-3xl bg-white shadow-xs flex flex-col gap-4"
                      >
                        <div className="flex items-center justify-between pb-3.5 border-b border-[#E8E4DF]">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#8DAA9D] animate-pulse" />
                            <span className="font-sans font-extrabold text-[#3D3B38] text-xs uppercase">Certified Menu Draft #{index + 1}</span>
                          </div>
                          <span className="font-mono text-[10px] text-[#8C8882]">
                            Cleared & Approved: {plan.editedAt}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="p-3.5 bg-[#F9F8F6] border border-[#E8E4DF] rounded-xl">
                            <span className="font-sans text-[10px] font-bold text-[#8C8882] uppercase tracking-wider">Breakfast</span>
                            <p className="font-sans text-sm mt-1 text-[#3D3B38] leading-normal">{plan.breakfast}</p>
                          </div>
                          <div className="p-3.5 bg-[#F9F8F6] border border-[#E8E4DF] rounded-xl">
                            <span className="font-sans text-[10px] font-bold text-[#8C8882] uppercase tracking-wider">Lunch</span>
                            <p className="font-sans text-sm mt-1 text-[#3D3B38] leading-normal">{plan.lunch}</p>
                          </div>
                          <div className="p-3.5 bg-[#F9F8F6] border border-[#E8E4DF] rounded-xl">
                            <span className="font-sans text-[10px] font-bold text-[#8C8882] uppercase tracking-wider">Dinner</span>
                            <p className="font-sans text-sm mt-1 text-[#3D3B38] leading-normal">{plan.dinner}</p>
                          </div>
                          <div className="p-3.5 bg-[#F9F8F6] border border-[#E8E4DF] rounded-xl">
                            <span className="font-sans text-[10px] font-bold text-[#8C8882] uppercase tracking-wider">Daily Snacks</span>
                            <p className="font-sans text-sm mt-1 text-[#3D3B38] leading-normal">{plan.snacks}</p>
                          </div>
                        </div>

                        {/* Approved Badge */}
                        <div className="p-3 bg-[#EEF2F1] border border-[#DDE5E3] rounded-xl flex items-center justify-between text-[11px] font-sans font-bold text-[#4A5D54]">
                          <span>✓ DIETARY SAFEGUARD VALIDATED</span>
                          <span className="font-mono">Cleared matching Trimester {plan.trimester} targets</span>
                        </div>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}

              {/* Tab 6: Portfolio Hub & Repository Checks */}
              {activeTab === 'portfolio' && (
                <motion.div
                  key="tab-portfolio"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <PortfolioHub />
                </motion.div>
              )}

            </AnimatePresence>
          </div>

        </section>

      </main>

      {/* footer */}
      <footer className="bg-[#F2EFEA] border-t border-[#E8E4DF] text-[#8C8882] py-6 px-4 text-center mt-auto" id="app-footer">
        <p className="font-sans text-[10px] text-[#A67D71] font-bold tracking-wider uppercase mb-1">
          MEDICAL DISCLAIMER: FOR EDUCATIONAL PURPOSES ONLY. ALWAYS CONSULT A PHYSICIAN BEFORE MAKING DIETARY CHANGES.
        </p>
        <p className="font-sans text-[9px] text-[#8C8882]">
          © 2026 BLOOM DIGITAL HEALTH • STUDENT ARCHITECT LOG • Powered by National NHMRC Australia Guidelines.
        </p>
      </footer>

    </div>
  );
}
