import { Trimester, UserProfile, DailyPlan } from './types';

// authoritative guidelines references (Grounding Knowledge Base)
export const GOLDEN_SOURCES = [
  {
    id: "nhmrc-guidelines",
    title: "Australian Dietary Guidelines (NHMRC)",
    scope: "National guidelines for maternal health, weight management and energy needs in pregnancy.",
    year: "2013 (Adopted 2026 Core standard)",
    sections: [
      {
        id: "section-2",
        name: "Section 2.1: Energy Requirements during Gestation",
        page: "Page 42, Paragraph 3 & Table 2.2",
        text: "Maternal energy requirements do not change significantly during the first trimester. In the second trimester, energy requirements increase by approximately +1,400 kJ/day. In the third trimester, requirements increase by approximately +1,900 kJ/day to support fetal growth and increased metabolic load. Over-consuming energy increases risk of gestational complications."
      },
      {
        id: "section-3.1",
        name: "Section 3.2.1: Folate and Neural Tube Defects (NTD)",
        page: "Page 55, Paragraph 1",
        text: "A daily intake of 600 mcg of Dietary Folate Equivalents (DFEs) is recommended in pregnancy. Supplementation of at least 400 mcg folic acid/day is recommended for at least one month before conception and during the first trimester to lower NTD risks. Upper limit is 1,000 mcg/day."
      },
      {
        id: "section-3.2",
        name: "Section 3.2.5: Iron Requirements",
        page: "Page 61, Table 3.4",
        text: "Iron requirements increase dramatically in pregnancy from 18 mg/day to 27 mg/day to support increased maternal red blood cell mass and placental/fetal growth. Routine iron supplementation is recommended if blood ferritin levels screen suboptimal under professional review."
      },
      {
        id: "section-3.3",
        name: "Section 3.2.8: Calcium Intake",
        page: "Page 68, Section 3.2.8",
        text: "Calcium daily target recommendation stands at 1,000 mg/day for pregnant women aged 19-50 (1,300 mg/day for adolescent pregnancies). Calcium is vital for skeletal tissue deposition. Absorption efficiency increases naturally, so additional dietary elevation is not routinely indicated unless intake of dairy/fortified foods is severely limited."
      },
      {
        id: "section-3.4",
        name: "Section 3.2.3: Iodine Demands",
        page: "Page 72, Paragraph 2",
        text: "Iodine demands rise to 220 mcg/day in pregnancy. NHMRC recommends a daily supplement of 150 mcg iodine to prevent developmental delay, congenital thyroid, and cognitive impairments. Safe Upper Limit is 1,100 mcg."
      },
      {
        id: "section-5",
        name: "Section 5.3: Microbiological Food Safety to Prevent Listeriosis",
        page: "Page 112, Box 5.1",
        text: "Pathogenic infections like Listeria and Salmonella pose severe maternal-fetal hazards. Avoid high-risk options: soft-serve ice cream, cold retail meats, pre-packaged salads, unpasteurised cheeses (brie, camembert, feta), and raw/undercooked seafood. Freshly cook all meals and wash all fresh raw vegetables thoroughly."
      }
    ]
  },
  {
    id: "ranzcog-guidelines",
    title: "RANZCOG Maternal Health Practice Guidelines",
    scope: "Clinical guidelines on gestational weight gain, pre-eclampsia screening, and gestational diabetes.",
    year: "2024",
    sections: [
      {
        id: "section-gwg",
        name: "Chapter 4: Gestational Weight Gain Targets",
        page: "Page 14, Paragraph 5",
        text: "Weight gain targets should be strictly disaggregated based on pre-pregnancy BMI: Normal BMI (18.5-24.9) should gain 11.5-16 kg; Overweight (25-29.9) gain 7-11.5 kg; Obese (>=30) should restrict weight gain to 5-9 kg to mitigate pre-eclampsia, macrosomia, and Caesarean section risk."
      },
      {
        id: "section-gdm",
        name: "Chapter 7: Screening of Gestational Diabetes Mellitus (GDM)",
        page: "Page 22, Section 7.2",
        text: "A 75g Oral Glucose Tolerance Test (OGTT) should be systematically offered at weeks 24-28 of gestation to all pregnant individuals, or sooner if risk indicators such as high BMI, maternal age >35, or family history are present."
      },
      {
        id: "section-pete",
        name: "Chapter 9: Hypertensive Disorders & Pre-eclampsia Triage",
        page: "Page 33, Table 9.1",
        text: "High-risk symptoms including persistent severe headaches, visual disturbances (flashing lights/blurs), sudden onset of swelling of the face/ankles, or severe upper abdominal pain can indicate pre-eclampsia. These are urgent clinical emergencies that require non-negotiable medical triage assessment and immediate referral."
      }
    ]
  }
];

// Helper to retrieve recommended daily targets based on trimester according to NHMRC
export function getNutrientTargets(trimester: Trimester): DailyPlan {
  // Base energy, protein, folate, iron, calcium, iodine
  // Base values for average pregnancy
  switch (trimester) {
    case '1':
      return {
        kilojoules: 8500, // No increase in 1st trimester
        protein: 60, // base
        folate: 600, // vital in 1st
        iron: 27,
        calcium: 1000,
        iodine: 220,
      };
    case '2':
      return {
        kilojoules: 8500 + 1400, // +1400 kJ in 2nd
        protein: 60 + 10,
        folate: 600,
        iron: 27,
        calcium: 1000,
        iodine: 220,
      };
    case '3':
      return {
        kilojoules: 8500 + 1900, // +1900 kJ in 3rd
        protein: 60 + 20,
        folate: 600,
        iron: 27,
        calcium: 1000,
        iodine: 220,
      };
    default:
      return {
        kilojoules: 8500,
        protein: 60,
        folate: 600,
        iron: 27,
        calcium: 1000,
        iodine: 220,
      };
  }
}

export interface HardcodedSafetyWarning {
  type: 'critical' | 'warning' | 'info';
  title: string;
  source: string;
  message: string;
  referralRequired: boolean;
}

// Hard-coded safety rules in TypeScript (Slides: "Hard-coding safety ensures high risk/BMI triggers non-negotiable referal")
export function checkHardcodedPregnancyRules(profile: UserProfile, symptoms: string[]): HardcodedSafetyWarning[] {
  const warnings: HardcodedSafetyWarning[] = [];
  
  // BMI Check
  const heightM = profile.height / 100;
  if (heightM > 0) {
    const bmi = profile.prePregnancyWeight / (heightM * heightM);
    if (bmi >= 30) {
      warnings.push({
        type: 'warning',
        title: 'Non-Negotiable Referral Protocol (Elevated Pre-Pregnancy BMI)',
        source: 'RANZCOG Guidelines Chapter 4, p. 14',
        message: 'A pre-pregnancy BMI >= 30.0 significantly escalates susceptibility to pre-eclampsia, gestational diabetes (GDM), and neonatal macrosomia. This system triggers an automated clinical alert demanding direct monitoring by your obstetrician and an early 75g Oral Glucose Tolerance Test (OGTT). Maximum recommended gestational weight gain is strictly limited to 5.0 to 9.0 kg.',
        referralRequired: true
      });
    }
  }

  // Double trigger symptom check for pre-eclampsia (swelling AND headaches/visual symptoms)
  const hasHeadache = symptoms.some(s => s.toLowerCase().includes('headache') || s.toLowerCase().includes('visual') || s.toLowerCase().includes('vision'));
  const hasSwelling = symptoms.some(s => s.toLowerCase().includes('swelling') || s.toLowerCase().includes('ankle') || s.toLowerCase().includes('puffiness'));
  
  if (hasHeadache && hasSwelling) {
    warnings.push({
      type: 'critical',
      title: 'CRITICAL WARNING: Urgent Pre-Eclampsia Emergency Triage Alert',
      source: 'RANZCOG Gestational Hypertension Protocol Chapter 9, p. 33',
      message: 'Persistent severe headaches combined with sudden swelling of the face, hands, or ankles are major clinical indicators of Gestational Pre-eclampsia (pregnancy-induced hypertension). Do NOT consult the AI. You MUST bypass automated advice and report to the nearest hospital emergency department or contact your obstetric team immediately for a blood pressure and urine protein examination.',
      referralRequired: true
    });
  } else if (hasHeadache) {
    warnings.push({
      type: 'warning',
      title: 'Clinical Symptom Watch (Neurological Stress)',
      source: 'RANZCOG Gestational Hypertension Protocol',
      message: 'Persistent severe headaches in pregnancy can indicate pregnancy-induced hypertension. Monitor your resting blood pressure and contact your primary healthcare provider if pains continue or are accompanied with visual disturbances.',
      referralRequired: false
    });
  } else if (hasSwelling) {
    warnings.push({
      type: 'info',
      title: 'Maternal Hydration & Fluid Retention Notice',
      source: 'NHMRC Dietary Guidelines, Section 3.2.8',
      message: 'Mild ankle swelling (edema) is common in the later trimesters due to fluid volume changes. Ensure adequate hydration (2.3+ Litres of water daily), elevate your feet, and restrict highly salted processed foods. If swelling becomes rapid or affects your face/hands, consult your midwife.',
      referralRequired: false
    });
  }

  // Trimester specific microbiological safety
  if (profile.trimester === '1') {
    warnings.push({
      type: 'info',
      title: 'Critical Initial Organogenesis Failsafe',
      source: 'NHMRC Section 3.2.1: Folate Guidance',
      message: 'During the first trimester (weeks 1-13), vital fetal organ systems and the neural tube are forming. Standard folic acid intake must be carefully verified to be at least 600 mcg daily. Strict compliance with microbiological safety (Listeriosis prevention) is active.',
      referralRequired: false
    });
  }

  // Symptom alerts for heavy nausea/vomiting (Hyperemesis Gravidarum check)
  const hasVomiting = symptoms.some(s => s.toLowerCase().includes('vomit') || s.toLowerCase().includes('nausea') || s.toLowerCase().includes('sickness'));
  if (hasVomiting && profile.trimester === '1') {
    warnings.push({
      type: 'warning',
      title: 'Hyperemesis Screening Guideline Alert',
      source: 'RANZCOG Clinical Care Standards for Morning Sickness',
      message: 'Severe persistent nausea and vomiting, especially when leading to dehydration, clinical weight loss, or electrolyte imbalances, can indicate Hyperemesis Gravidarum. Try small, dry, frequent high-protein snacks (like safe nuts or toast) and seek medical review if you cannot keep fluids down for over 12 hours.',
      referralRequired: false
    });
  }

  return warnings;
}
