import axios from 'axios'
import { SeverityLevel } from '@/lib/utils'

export interface DrugInteraction {
  id: string
  drug1: string
  drug2: string
  severity: SeverityLevel
  description: string
  symptoms: string[]
  mechanism: string
  recommendations: string[]
}

// Enhanced drug database with more medications
const drugDatabase: Record<string, { name: string, alternatives: string[], category?: string }> = {
  'acetaminophen': { name: 'Acetaminophen (Tylenol)', alternatives: ['ibuprofen', 'naproxen'], category: 'Pain reliever' },
  'ibuprofen': { name: 'Ibuprofen (Advil, Motrin)', alternatives: ['acetaminophen', 'naproxen'], category: 'NSAID' },
  'aspirin': { name: 'Aspirin (Bayer)', alternatives: ['acetaminophen', 'ibuprofen'], category: 'NSAID' },
  'warfarin': { name: 'Warfarin (Coumadin)', alternatives: ['heparin', 'apixaban', 'rivaroxaban'], category: 'Anticoagulant' },
  'lisinopril': { name: 'Lisinopril (Prinivil, Zestril)', alternatives: ['losartan', 'amlodipine'], category: 'ACE inhibitor' },
  'amlodipine': { name: 'Amlodipine (Norvasc)', alternatives: ['lisinopril', 'metoprolol'], category: 'Calcium channel blocker' },
  'metformin': { name: 'Metformin (Glucophage)', alternatives: ['glipizide', 'insulin', 'sitagliptin'], category: 'Antidiabetic' },
  'simvastatin': { name: 'Simvastatin (Zocor)', alternatives: ['atorvastatin', 'rosuvastatin'], category: 'Statin' },
  'omeprazole': { name: 'Omeprazole (Prilosec)', alternatives: ['famotidine', 'pantoprazole'], category: 'Proton pump inhibitor' },
  'levothyroxine': { name: 'Levothyroxine (Synthroid)', alternatives: ['liothyronine'], category: 'Thyroid hormone' },
  'atorvastatin': { name: 'Atorvastatin (Lipitor)', alternatives: ['simvastatin', 'rosuvastatin'], category: 'Statin' },
  'metoprolol': { name: 'Metoprolol (Lopressor)', alternatives: ['atenolol', 'carvedilol'], category: 'Beta blocker' },
  'albuterol': { name: 'Albuterol (ProAir, Ventolin)', alternatives: ['levalbuterol', 'ipratropium'], category: 'Bronchodilator' },
  'fluoxetine': { name: 'Fluoxetine (Prozac)', alternatives: ['sertraline', 'escitalopram'], category: 'SSRI' },
  'sertraline': { name: 'Sertraline (Zoloft)', alternatives: ['fluoxetine', 'escitalopram'], category: 'SSRI' },
  'losartan': { name: 'Losartan (Cozaar)', alternatives: ['lisinopril', 'valsartan'], category: 'ARB' },
  'amoxicillin': { name: 'Amoxicillin (Amoxil)', alternatives: ['azithromycin', 'cephalexin'], category: 'Antibiotic' },
  'azithromycin': { name: 'Azithromycin (Zithromax)', alternatives: ['amoxicillin', 'clarithromycin'], category: 'Antibiotic' },
  'escitalopram': { name: 'Escitalopram (Lexapro)', alternatives: ['fluoxetine', 'sertraline'], category: 'SSRI' },
  'hydrochlorothiazide': { name: 'Hydrochlorothiazide (Microzide)', alternatives: ['furosemide', 'chlorthalidone'], category: 'Diuretic' },
  'prednisone': { name: 'Prednisone (Deltasone)', alternatives: ['methylprednisolone', 'dexamethasone'], category: 'Corticosteroid' },
  'citalopram': { name: 'Citalopram (Celexa)', alternatives: ['escitalopram', 'sertraline'], category: 'SSRI' },
  // New added drugs
  'venlafaxine': { name: 'Venlafaxine (Effexor)', alternatives: ['duloxetine', 'desvenlafaxine'], category: 'SNRI' },
  'duloxetine': { name: 'Duloxetine (Cymbalta)', alternatives: ['venlafaxine', 'milnacipran'], category: 'SNRI' },
  'tramadol': { name: 'Tramadol (Ultram)', alternatives: ['codeine', 'hydrocodone'], category: 'Opioid analgesic' },
  'gabapentin': { name: 'Gabapentin (Neurontin)', alternatives: ['pregabalin', 'duloxetine'], category: 'Anticonvulsant' },
  'pregabalin': { name: 'Pregabalin (Lyrica)', alternatives: ['gabapentin', 'duloxetine'], category: 'Anticonvulsant' },
  'rivaroxaban': { name: 'Rivaroxaban (Xarelto)', alternatives: ['apixaban', 'warfarin'], category: 'Anticoagulant' },
  'apixaban': { name: 'Apixaban (Eliquis)', alternatives: ['rivaroxaban', 'warfarin'], category: 'Anticoagulant' },
  'rosuvastatin': { name: 'Rosuvastatin (Crestor)', alternatives: ['atorvastatin', 'simvastatin'], category: 'Statin' },
  'montelukast': { name: 'Montelukast (Singulair)', alternatives: ['zafirlukast', 'zileuton'], category: 'Leukotriene modifier' },
  'loratadine': { name: 'Loratadine (Claritin)', alternatives: ['cetirizine', 'fexofenadine'], category: 'Antihistamine' },
  'cetirizine': { name: 'Cetirizine (Zyrtec)', alternatives: ['loratadine', 'fexofenadine'], category: 'Antihistamine' },
  'fexofenadine': { name: 'Fexofenadine (Allegra)', alternatives: ['cetirizine', 'loratadine'], category: 'Antihistamine' },
  'tadalafil': { name: 'Tadalafil (Cialis)', alternatives: ['sildenafil', 'vardenafil'], category: 'PDE5 inhibitor' },
  'sildenafil': { name: 'Sildenafil (Viagra)', alternatives: ['tadalafil', 'vardenafil'], category: 'PDE5 inhibitor' },
  'furosemide': { name: 'Furosemide (Lasix)', alternatives: ['hydrochlorothiazide', 'bumetanide'], category: 'Loop diuretic' },
  'carvedilol': { name: 'Carvedilol (Coreg)', alternatives: ['metoprolol', 'propranolol'], category: 'Beta blocker' },
  'pantoprazole': { name: 'Pantoprazole (Protonix)', alternatives: ['omeprazole', 'esomeprazole'], category: 'Proton pump inhibitor' },
  'esomeprazole': { name: 'Esomeprazole (Nexium)', alternatives: ['omeprazole', 'pantoprazole'], category: 'Proton pump inhibitor' },
  'clopidogrel': { name: 'Clopidogrel (Plavix)', alternatives: ['prasugrel', 'ticagrelor'], category: 'Antiplatelet' },
  'insulin': { name: 'Insulin (Various)', alternatives: ['metformin', 'glipizide'], category: 'Antidiabetic' }
};

// Enhanced interactions database
const knownInteractions: Record<string, DrugInteraction> = {
  'warfarin-aspirin': {
    id: 'warfarin-aspirin',
    drug1: 'warfarin',
    drug2: 'aspirin',
    severity: SeverityLevel.MAJOR,
    description: 'Concurrent use of warfarin and aspirin may result in an increased risk of bleeding.',
    symptoms: ['Excessive bleeding', 'Bruising', 'Blood in urine or stool', 'Severe headache', 'Dizziness', 'Weakness'],
    mechanism: 'Both drugs affect blood clotting through different mechanisms, resulting in additive anticoagulant effects.',
    recommendations: [
      'Avoid combination when possible',
      'If coadministration is necessary, monitor prothrombin time/INR closely',
      'Watch for signs of bleeding',
      'Consider alternative antiplatelet agents with lower bleeding risk'
    ]
  },
  'simvastatin-omeprazole': {
    id: 'simvastatin-omeprazole',
    drug1: 'simvastatin',
    drug2: 'omeprazole',
    severity: SeverityLevel.MODERATE,
    description: 'Omeprazole may increase the blood levels of simvastatin, potentially increasing the risk of side effects.',
    symptoms: ['Muscle pain or weakness', 'Fatigue', 'Elevated liver enzymes', 'Rhabdomyolysis (rare)'],
    mechanism: 'Omeprazole inhibits CYP3A4 enzyme, which is responsible for metabolizing simvastatin.',
    recommendations: [
      'Consider using alternative proton pump inhibitor like pantoprazole',
      'Monitor for symptoms of muscle pain or weakness',
      'Consider lower simvastatin dosage if coadministration is necessary',
      'Periodic monitoring of liver function and creatine kinase'
    ]
  },
  'fluoxetine-sertraline': {
    id: 'fluoxetine-sertraline',
    drug1: 'fluoxetine',
    drug2: 'sertraline',
    severity: SeverityLevel.CONTRAINDICATED,
    description: 'Concurrent use of multiple SSRIs can cause serotonin syndrome, a potentially life-threatening condition.',
    symptoms: ['Agitation', 'Hallucinations', 'Rapid heart rate', 'Fever', 'Excessive sweating', 'Shivering', 'Dilated pupils', 'Muscle rigidity', 'Seizures'],
    mechanism: 'Both medications increase serotonin levels, potentially leading to excessive serotonin accumulation in the body.',
    recommendations: [
      'Avoid combination completely',
      'Allow adequate washout period when switching between SSRIs',
      'Consider alternative classes of antidepressants if multiple agents are needed',
      'Seek immediate medical attention if symptoms of serotonin syndrome develop'
    ]
  },
  'lisinopril-amlodipine': {
    id: 'lisinopril-amlodipine',
    drug1: 'lisinopril',
    drug2: 'amlodipine',
    severity: SeverityLevel.MINOR,
    description: 'This combination is often used intentionally for blood pressure control, but may cause additive hypotensive effects.',
    symptoms: ['Dizziness', 'Lightheadedness', 'Fatigue', 'Mild headache'],
    mechanism: 'Both medications lower blood pressure through different mechanisms, resulting in additive effects.',
    recommendations: [
      'Start with lower doses of each medication',
      'Monitor blood pressure regularly',
      'Rise slowly from sitting or lying position',
      'Stay hydrated and avoid alcohol'
    ]
  },
  'metformin-ibuprofen': {
    id: 'metformin-ibuprofen',
    drug1: 'metformin',
    drug2: 'ibuprofen',
    severity: SeverityLevel.MODERATE,
    description: 'Long-term use of ibuprofen with metformin may affect kidney function and blood glucose control.',
    symptoms: ['Changes in blood sugar levels', 'Nausea', 'Vomiting', 'Stomach discomfort', 'Signs of kidney dysfunction'],
    mechanism: 'Ibuprofen may affect kidney function, which can alter metformin clearance and increase risk of lactic acidosis.',
    recommendations: [
      'Use acetaminophen instead of ibuprofen when possible',
      'Monitor blood glucose more frequently during coadministration',
      'Limited duration of NSAID use',
      'Ensure adequate hydration'
    ]
  },
  'warfarin-amoxicillin': {
    id: 'warfarin-amoxicillin',
    drug1: 'warfarin',
    drug2: 'amoxicillin',
    severity: SeverityLevel.MODERATE,
    description: 'Amoxicillin may increase the anticoagulant effect of warfarin, increasing bleeding risk.',
    symptoms: ['Easy bruising', 'Unusual bleeding', 'Prolonged bleeding from cuts', 'Blood in urine or stool'],
    mechanism: 'Amoxicillin can alter gut flora that produce vitamin K, affecting warfarin metabolism.',
    recommendations: [
      'Monitor INR more frequently during and after amoxicillin therapy',
      'Adjust warfarin dose as needed based on INR results',
      'Watch for signs of increased bleeding',
      'Consider probiotic supplementation'
    ]
  },
  'fluoxetine-citalopram': {
    id: 'fluoxetine-citalopram',
    drug1: 'fluoxetine',
    drug2: 'citalopram',
    severity: SeverityLevel.CONTRAINDICATED,
    description: 'Combining multiple SSRIs significantly increases the risk of serotonin syndrome.',
    symptoms: ['Confusion', 'Agitation', 'Rapid heart rate', 'High blood pressure', 'Dilated pupils', 'Loss of muscle coordination', 'Muscle rigidity', 'Heavy sweating', 'Diarrhea'],
    mechanism: 'Both medications increase serotonin levels, leading to excessive serotonin in the brain and body.',
    recommendations: [
      'Never use these medications together',
      'Allow at least 14 days when switching between these medications',
      'Consider non-SSRI alternatives when multiple antidepressants are needed',
      'Seek emergency medical care if symptoms of serotonin syndrome appear'
    ]
  },
  // New added interactions
  'warfarin-clopidogrel': {
    id: 'warfarin-clopidogrel',
    drug1: 'warfarin',
    drug2: 'clopidogrel',
    severity: SeverityLevel.MAJOR,
    description: 'Combined use may significantly increase the risk of bleeding.',
    symptoms: ['Excessive bleeding', 'Bruising', 'Blood in urine or stool', 'Severe headache', 'Dizziness'],
    mechanism: 'Both medications inhibit different mechanisms of blood clotting, resulting in additive anticoagulant effects.',
    recommendations: [
      'Avoid combination when possible',
      'If combination therapy is necessary, closely monitor for bleeding complications',
      'Consider lower doses of both medications',
      'More frequent INR monitoring'
    ]
  },
  'sildenafil-nitroglycerin': {
    id: 'sildenafil-nitroglycerin',
    drug1: 'sildenafil',
    drug2: 'nitroglycerin',
    severity: SeverityLevel.CONTRAINDICATED,
    description: 'This combination can cause severe hypotension (low blood pressure), possibly leading to heart attack or stroke.',
    symptoms: ['Severe dizziness', 'Fainting', 'Chest pain', 'Blurred vision', 'Severe headache'],
    mechanism: 'Both medications cause vasodilation and decrease blood pressure. When combined, they can cause dangerous drops in blood pressure.',
    recommendations: [
      'This combination is absolutely contraindicated',
      'Do not take sildenafil within 24 hours of taking nitrates',
      'Seek medical attention immediately if experiencing symptoms',
      'Inform all healthcare providers about all medications you are taking'
    ]
  },
  'tramadol-fluoxetine': {
    id: 'tramadol-fluoxetine',
    drug1: 'tramadol',
    drug2: 'fluoxetine',
    severity: SeverityLevel.MAJOR,
    description: 'This combination increases the risk of serotonin syndrome and seizures.',
    symptoms: ['Confusion', 'Agitation', 'Tremor', 'Muscle rigidity', 'Increased body temperature', 'Seizures', 'Irregular heartbeat'],
    mechanism: 'Fluoxetine inhibits the metabolism of tramadol and both drugs increase serotonin levels.',
    recommendations: [
      'Avoid this combination when possible',
      'If coadministration is necessary, use lower doses of tramadol',
      'Monitor for signs of serotonin syndrome',
      'Consider alternative pain management options'
    ]
  },
  'warfarin-rosuvastatin': {
    id: 'warfarin-rosuvastatin',
    drug1: 'warfarin',
    drug2: 'rosuvastatin',
    severity: SeverityLevel.MODERATE,
    description: 'Rosuvastatin may enhance the anticoagulant effect of warfarin.',
    symptoms: ['Easy bruising', 'Increased bleeding time', 'Nosebleeds', 'Blood in urine or stool'],
    mechanism: 'Rosuvastatin may decrease the metabolism of warfarin, leading to increased anticoagulant effects.',
    recommendations: [
      'Monitor INR more frequently when starting or changing rosuvastatin dose',
      'Adjust warfarin dosage as needed based on INR results',
      'Watch for signs of increased bleeding',
      'Consider alternative statin with less interaction potential if appropriate'
    ]
  },
  'metformin-insulin': {
    id: 'metformin-insulin',
    drug1: 'metformin',
    drug2: 'insulin',
    severity: SeverityLevel.MODERATE,
    description: 'Combined use may increase the risk of hypoglycemia (low blood sugar).',
    symptoms: ['Shakiness', 'Dizziness', 'Sweating', 'Hunger', 'Confusion', 'Irritability', 'Rapid heartbeat'],
    mechanism: 'Both medications lower blood glucose through different mechanisms, resulting in additive effects.',
    recommendations: [
      'Monitor blood glucose more frequently',
      'Adjust insulin doses as needed',
      'Be aware of hypoglycemia symptoms',
      'Carry glucose tablets or other quick-acting carbohydrates',
      'Consider insulin dose reduction when starting metformin'
    ]
  },
  'amlodipine-simvastatin': {
    id: 'amlodipine-simvastatin',
    drug1: 'amlodipine',
    drug2: 'simvastatin',
    severity: SeverityLevel.MODERATE,
    description: 'Amlodipine may increase the blood levels of simvastatin, increasing the risk of muscle-related side effects.',
    symptoms: ['Muscle pain', 'Muscle weakness', 'Fatigue', 'Dark urine', 'Kidney problems'],
    mechanism: 'Amlodipine inhibits the metabolism of simvastatin by affecting CYP3A4 enzyme activity.',
    recommendations: [
      'Limit simvastatin dose to 20mg daily when used with amlodipine',
      'Monitor for muscle symptoms',
      'Consider switching to a statin with fewer interactions (e.g., pravastatin)',
      'Periodic monitoring of creatine kinase and liver function'
    ]
  },
  'gabapentin-pregabalin': {
    id: 'gabapentin-pregabalin',
    drug1: 'gabapentin',
    drug2: 'pregabalin',
    severity: SeverityLevel.MODERATE,
    description: 'Combined use may cause additive central nervous system depression.',
    symptoms: ['Excessive sedation', 'Dizziness', 'Confusion', 'Impaired coordination', 'Respiratory depression'],
    mechanism: 'Both medications are structural analogues of GABA and have similar mechanisms of action, leading to additive CNS effects.',
    recommendations: [
      'Avoid combination unless directed by healthcare provider',
      'Start with lower doses if combination is necessary',
      'Monitor for increased side effects',
      'Avoid activities requiring mental alertness until effects are known',
      'Avoid alcohol and other CNS depressants'
    ]
  }
};

// Get formatted drug name
export const getDrugName = (drugId: string): string => {
  return drugDatabase[drugId]?.name || drugId;
};

// Get drug category
export const getDrugCategory = (drugId: string): string => {
  return drugDatabase[drugId]?.category || 'Unknown';
};

// Get drug alternatives
export const getDrugAlternatives = (drugId: string): string[] => {
  return drugDatabase[drugId]?.alternatives || [];
};

// Get all available drugs for autocomplete
export const getAllDrugs = (): { id: string, name: string, category?: string }[] => {
  return Object.entries(drugDatabase).map(([id, data]) => ({
    id,
    name: data.name,
    category: data.category
  }));
};

// Get drugs that are known to interact with the selected drugs
export const getInteractingDrugs = (drugIds: string[]): string[] => {
  // Create a set to avoid duplicates
  const interactingDrugIds = new Set<string>();
  
  // Check all interactions for drugs that interact with any of the selected drugs
  Object.values(knownInteractions).forEach(interaction => {
    if (drugIds.includes(interaction.drug1) && !drugIds.includes(interaction.drug2)) {
      interactingDrugIds.add(interaction.drug2);
    }
    if (drugIds.includes(interaction.drug2) && !drugIds.includes(interaction.drug1)) {
      interactingDrugIds.add(interaction.drug1);
    }
  });
  
  return Array.from(interactingDrugIds);
};

// Get commonly prescribed medications
export const getCommonMedications = (): string[] => {
  return ['acetaminophen', 'ibuprofen', 'lisinopril', 'metformin', 'atorvastatin', 'levothyroxine'];
};

// Check drug interaction
export const checkDrugInteraction = async (
  drugs: string[]
): Promise<DrugInteraction[]> => {
  // This would be an API call in a real application
  // Simulating API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const interactions: DrugInteraction[] = [];
  
  // Check all possible drug pairs
  for (let i = 0; i < drugs.length; i++) {
    for (let j = i + 1; j < drugs.length; j++) {
      const drug1 = drugs[i];
      const drug2 = drugs[j];
      
      // Check if interaction exists (in either order)
      const interactionKey1 = `${drug1}-${drug2}`;
      const interactionKey2 = `${drug2}-${drug1}`;
      
      const interaction = knownInteractions[interactionKey1] || knownInteractions[interactionKey2];
      
      if (interaction) {
        interactions.push(interaction);
      }
    }
  }
  
  return interactions;
};