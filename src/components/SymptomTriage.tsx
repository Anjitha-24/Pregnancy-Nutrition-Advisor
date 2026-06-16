import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Plus, ChevronRight, Activity, Smile, FileText } from 'lucide-react';
import { checkHardcodedPregnancyRules, GOLDEN_SOURCES } from '../knowledge_base';
import { UserProfile } from '../types';

interface SymptomTriageProps {
  profile: UserProfile;
  onChangeSymptoms: (selected: string[]) => void;
}

const PREBUILT_SYMPTOMS = [
  { name: 'Mild Fatigue', isEmergency: false },
  { name: 'Nausea / Mild Morning Sickness', isEmergency: false },
  { name: 'Occasional Lower Backache', isEmergency: false },
  { name: 'Food Cravings or Aversions', isEmergency: false },
  { name: 'Severe Continuous Headache', isEmergency: true },
  { name: 'Sudden Swelling of Face, Hands, or Ankles', isEmergency: true },
  { name: 'Visual Disturbances (Blurry / Spots)', isEmergency: true },
  { name: 'Unusual Persistent Vomiting', isEmergency: true },
];

export default function SymptomTriage({ profile, onChangeSymptoms }: SymptomTriageProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [showCitation, setShowCitation] = useState(false);

  const handleToggle = (symptomName: string) => {
    let updated;
    if (selected.includes(symptomName)) {
      updated = selected.filter(s => s !== symptomName);
    } else {
      updated = [...selected, symptomName];
    }
    setSelected(updated);
    onChangeSymptoms(updated);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSymptom.trim()) return;
    if (!selected.includes(customSymptom.trim())) {
      const updated = [...selected, customSymptom.trim()];
      setSelected(updated);
      onChangeSymptoms(updated);
    }
    setCustomSymptom('');
  };

  // Compile hardcoded constraints derived directly from local logic
  const safetyWarnings = checkHardcodedPregnancyRules(profile, selected);

  // Exception reporting splits: Normal vs alarming
  const activeEmergencies = selected.filter(sName => 
    PREBUILT_SYMPTOMS.find(ps => ps.name === sName)?.isEmergency === true
  );

  const activeNormals = selected.filter(sName => 
    PREBUILT_SYMPTOMS.find(ps => ps.name === sName)?.isEmergency === false
  );

  return (
    <div className="bg-white rounded-3xl border border-[#E8E4DF] p-6 shadow-sm overflow-hidden" id="symptom-triage">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#E8E4DF]">
        <div className="p-2.5 rounded-full bg-[#EEF2F1] text-[#4A5D54]">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-serif text-[#4A5D54] font-medium text-[16px]">Exception-Reported Symptom Logger</h3>
          <p className="font-sans text-xs text-[#8C8882]">Log maternal wellness signals safely using RANZCOG standards</p>
        </div>
      </div>

      {/* Exception Reporting Alert Banner (F-Pattern Area) */}
      <AnimatePresence>
        {safetyWarnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 space-y-3 overflow-hidden"
          >
            {safetyWarnings.map((warning, index) => (
              <div
                key={index}
                className={`p-4 rounded-2xl border flex flex-col gap-2 ${
                  warning.type === 'critical'
                    ? 'bg-[#FDF1EE] border-[#F8E3DE] text-[#A67D71]'
                    : warning.type === 'warning'
                    ? 'bg-[#FAF7F2] border-[#E8E4DF] text-[#3D3B38]'
                    : 'bg-[#EEF2F1] border-[#DDE5E3] text-[#4A5D54]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className={`h-4.5 w-4.5 shrink-0 ${warning.type === 'critical' ? 'text-[#A67D71] animate-pulse' : 'text-[#8DAA9D]'}`} />
                  <span className="font-sans text-sm font-bold">{warning.title}</span>
                </div>
                <p className="font-sans text-[12px] leading-relaxed opacity-95">
                  {warning.message}
                </p>
                <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-[#E8E4DF]/60">
                  <span className="font-sans text-[10px] uppercase tracking-wider font-semibold opacity-75">
                    Source: {warning.source}
                  </span>
                  
                  {warning.referralRequired && (
                    <button
                      onClick={() => setShowCitation(!showCitation)}
                      className="text-[11px] font-sans font-bold underline flex items-center gap-1 hover:opacity-85 text-[#A67D71]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      View Guideline Authority
                    </button>
                  )}
                </div>

                {showCitation && warning.referralRequired && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 p-3 bg-white rounded-xl border border-[#E8E4DF] text-[#3D3B38] font-serif text-[11px] leading-normal italic"
                  >
                    "{GOLDEN_SOURCES[1].sections[2].text}"
                  </motion.div>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid selector: Normal vs Emergency split styled separately to guard against overload */}
      <h4 className="font-sans text-xs font-semibold text-[#8C8882] uppercase tracking-wider mb-2">Common Pregnancy Symptoms</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
        {PREBUILT_SYMPTOMS.map((sym, idx) => {
          const isSelected = selected.includes(sym.name);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleToggle(sym.name)}
              className={`p-3 rounded-2xl text-left font-sans text-xs transition-all border flex items-center justify-between ${
                isSelected
                  ? sym.isEmergency
                    ? 'bg-[#FDF1EE] border-[#F8E3DE] text-[#A67D71] font-semibold'
                    : 'bg-[#EEF2F1] border-[#DDE5E3] text-[#4A5D54] font-semibold'
                  : 'bg-[#F9F8F6] border-[#E8E4DF] text-[#8C8882] hover:bg-[#F2EFEA]'
              }`}
            >
              <span className="flex items-center gap-2">
                {sym.isEmergency ? (
                  <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-[#A67D71] animate-pulse' : 'bg-red-300'}`} />
                ) : (
                  <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-[#8DAA9D]' : 'bg-teal-300 opacity-60'}`} />
                )}
                {sym.name}
              </span>
              <ChevronRight className={`h-3 w-3 shrink-0 ${isSelected ? 'rotate-90 text-slate-500' : 'text-slate-300'}`} />
            </button>
          );
        })}
      </div>

      {/* Custom symptoms entry form */}
      <form onSubmit={handleAddCustom} className="flex gap-2">
        <input
          type="text"
          value={customSymptom}
          onChange={(e) => setCustomSymptom(e.target.value)}
          placeholder="Enter other specific symptom..."
          className="flex-1 px-3 py-2 border border-[#E8E4DF] rounded-xl font-sans text-xs bg-[#F9F8F6] focus:outline-none focus:ring-1 focus:ring-[#8DAA9D] text-[#3D3B38]"
        />
        <button
          type="submit"
          className="p-2 border border-[#E8E4DF] bg-[#F2EFEA] hover:bg-[#E8E4DF] rounded-xl text-[#4A5D54] flex items-center justify-center transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {/* Exception reporting analysis segment (Slide 9 principles: normal results are greyed out, focusing on abnormal ones) */}
      {selected.length > 0 && (
        <div className="mt-4 p-3 bg-[#F9F8F6] rounded-2xl border border-[#E8E4DF] font-sans text-[11px] text-[#8C8882]">
          <span className="font-semibold text-[#4A5D54] block mb-1">Active Symptoms Log Summary:</span>
          <div className="flex flex-col gap-1.5">
            {activeEmergencies.length > 0 && (
              <p className="text-[#A67D71] font-semibold flex items-center gap-1">
                ⚠️ [CRITICAL INDICATION]: {activeEmergencies.join(', ')} (Elevated vigilance, see warning rules)
              </p>
            )}
            {activeNormals.length > 0 && (
              <p className="text-[#8C8882] opacity-80 flex items-center gap-1 font-light">
                <Smile className="h-3 w-3 inline text-[#8DAA9D]" /> [Standard physiology]: {activeNormals.join(', ')} (Within typical parameters)
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
