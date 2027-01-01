// Selected fields from the five public synthetic eval/results files. No live patient input.
// Counts are citation entries, in EHR, anamnesis and triage order, not distinct documents.
const clinicalRecords = {
  "revision": "470a671da74abca95e15a3853cd2318a740581de",
  "cases": [
    {
      "file": "S1_missed_medication_result.json",
      "urgency": "Urgent",
      "confidence": "high",
      "chartConfidence": "medium",
      "historyConfidence": "high",
      "query": "What is the cause of this patient's sustained elevated blood pressure, and what is their current treatment regimen?",
      "chart": "2025-05-11T09:00:00 (Primary Care Visit): Patient started on Lisinopril 20mg daily for BP control. Tolerating well at this visit. No cough reported today.",
      "history": "Lisinopril: patient self-reports 40% adherence over the recent period, having self-discontinued approximately 3 weeks ago due to a reported cough side effect. Patient did not inform the clinic prior to discontinuation.",
      "gaps": "The EHR lacks documentation regarding the cause of the sustained elevated blood pressure, past antihypertensive medications prior to Lisinopril, or any blood pressure readings before 2026-04-16. There is no documentation of medication changes or discontinuation in the EHR. While anamnesis reports the cough resolved around 10 days ago, the exact timing of Lisinopril discontinuation relative to the RPM alert is based on patient self-report and requires confirmation. The patient's understanding of their condition and treatment adherence needs further exploration.",
      "counts": [
        7,
        10,
        3
      ]
    },
    {
      "file": "S2_false_alarm_result.json",
      "urgency": "Routine",
      "confidence": "high",
      "chartConfidence": "high",
      "historyConfidence": "high",
      "query": "Why has this patient's fasting glucose risen, and is this an isolated event or indicative of a new uncontrolled trend?",
      "chart": "2026-06-05T09:00:00 (Endocrinology Follow-up): HbA1c remains above goal at 8.1%. Increasing Metformin to 1000mg BID. Discussed dietary modification, recommended reducing refined carbohydrate intake. Patient agreeable to trial of stricter carb counting.",
      "history": "Patient started a new lower-carbohydrate eating plan about a week ago on recommendation from his endocrinologist.",
      "gaps": "The Triage agent notes this is a single fasting glucose reading without trend data. The EHR record does not contain specific fasting glucose values, only HbA1c, and the exact reason for the previous suboptimal control leading to the HbA1c rise is not further elaborated beyond 'suboptimal control' (EHR). The anamnesis record provides only the patient's self-reported observations and interpretations of 'higher numbers' and does not provide objective fasting glucose values or a clinical assessment of whether this constitutes an 'uncontrolled trend' or an 'isolated event' (Anamnesis). The full impact of the recently initiated lower-carbohydrate diet on the patient's glucose control is still evolving.",
      "counts": [
        7,
        9,
        3
      ]
    },
    {
      "file": "S3_silent_deterioration_result.json",
      "urgency": "Urgent",
      "confidence": "medium",
      "chartConfidence": "low",
      "historyConfidence": "high",
      "query": "What is the cause of this patient's sustained 7 lb weight gain over the past two weeks, and is it related to their underlying condition or treatment?",
      "chart": "2026-03-17T09:00:00 (Cardiology Follow-up): HFrEF, EF 35% on last echo. Stable on current GDMT. Weight stable at 168 lbs in clinic. No peripheral edema noted on exam. Continue current regimen.",
      "history": "Ankle swelling, increasing over past 1-2 weeks, worse by end of day",
      "gaps": "The EHR has low retrieval confidence and explicitly flags that it lacks information on the patient's weight two weeks prior, any documented weight gain, or recent changes affecting fluid balance (EHR). Anamnesis data does not explicitly state the patient's weight or confirm the 7 lb gain, though reported symptoms are consistent with it (Anamnesis). The patient's diet and total fluid intake are not documented (Anamnesis). The exact timing and frequency of missed Furosemide doses are not specified beyond 'occasionally' (Anamnesis).",
      "counts": [
        7,
        8,
        3
      ]
    },
    {
      "file": "S4_incomplete_record_result.json",
      "urgency": "Urgent",
      "confidence": "low",
      "chartConfidence": "low",
      "historyConfidence": "high",
      "query": "Is this patient's elevated blood pressure being treated, and what can be established about their actual cardiovascular history given the unconfirmed baseline?",
      "chart": "2026-06-10 (New Patient Intake (Transfer)): Patient transferring care from out-of-state. Reports history of Type 2 Diabetes and hypertension. Prior records requested from previous provider but not yet received. Treating on patient-reported history pending records.",
      "history": "Patient reports a history of 'high blood pressure' for about 8 years",
      "gaps": "The EHR has low retrieval confidence and flags significant gaps: no antihypertensive medication is documented, no blood pressure readings are available, and the diagnosis of Essential Hypertension is patient-reported and unconfirmed pending prior records (EHR). The anamnesis also flags that specific details of the patient's 8-year history of 'high blood pressure' (e.g., diagnostic criteria, specific treatments, control levels, complications) are not available, making the baseline unconfirmed (Anamnesis). The patient's current medication adherence for Metformin is unknown/unconfirmed, and they could not recall specific names or doses of prior blood pressure medications (Anamnesis). The RPM alert's baseline threshold for BP is estimated and not confirmed in the record (Triage).",
      "counts": [
        9,
        12,
        8
      ]
    },
    {
      "file": "S5_conflicting_data_result.json",
      "urgency": "Urgent",
      "confidence": "medium",
      "chartConfidence": "high",
      "historyConfidence": "high",
      "query": "What factors are contributing to this patient's sustained elevated blood pressure, and is their current management plan adequate?",
      "chart": "2026-05-26T09:00:00 (Nephrology Follow-up): BP remains elevated despite reported adherence to dual agent regimen. Urine drug screen suggests sub-therapeutic Losartan levels. Adherence discussed with patient; patient reports taking medications as prescribed. Discrepancy noted, will monitor.",
      "history": "Losartan: Patient self-reports 100% adherence, taking every day. The medication adherence log notes this self-report conflicts with a sub-therapeutic urine drug screen result in the EHR.",
      "gaps": "The specific reason for the sub-therapeutic Losartan levels (e.g., actual non-adherence, malabsorption, rapid metabolism) is not definitively documented beyond the patient's report of adherence and the noted discrepancy (EHR, Anamnesis). The EHR did not provide specific blood pressure readings from the 2026-05-26 visit, only stating that BP 'remains elevated' (EHR). The current management plan in the EHR is noted to be 'will monitor' regarding the discrepancy, but further specific adjustments or investigations are not detailed (EHR). The anamnesis record reflects the patient's self-report only and cannot, by itself, resolve the documented conflict (Anamnesis). No other potential contributing factors to elevated BP (e.g., specific dietary habits, other medical conditions) are mentioned in the provided EHR excerpts (EHR).",
      "counts": [
        11,
        9,
        4
      ]
    }
  ]
};
if(typeof module!=="undefined")module.exports=clinicalRecords;
