export const INCOME_ORDER = {
  below_1l: 1,
  '1l_to_2_5l': 2,
  '2_5l_to_5l': 3,
  above_5l: 4,
};

const INCOME_CAP_LABELS = {
  below_1l: {
    en: 'family income below ₹1 lakh/year (₹1.2L statutory)',
    ta: 'ஆண்டு வருமானம் ₹1 லட்சத்திற்குள் (₹1.2 ல. விதி)',
  },
  '1l_to_2_5l': {
    en: 'family income up to ₹2.5 lakh/year',
    ta: 'ஆண்டு வருமானம் ₹2.5 லட்சத்திற்குள்',
  },
  '2_5l_to_5l': {
    en: 'family income up to ₹5 lakh/year',
    ta: 'ஆண்டு வருமானம் ₹5 லட்சத்திற்குள்',
  },
  above_5l: {
    en: 'no income limit',
    ta: 'வருமான வரம்பு இல்லை',
  },
};

const GENDER_LABELS = {
  female: { en: 'women', ta: 'பெண்கள்' },
  male: { en: 'men', ta: 'ஆண்கள்' },
  other: { en: 'other genders', ta: 'மற்ற பாலினத்தவர்' },
};

const OCCUPATION_LABELS = {
  student_school: { en: 'school student', ta: 'பள்ளி மாணவர்' },
  student_college: { en: 'college/ITI/diploma student', ta: 'கல்லூரி/ITI/டிப்ளமோ மாணவர்' },
  homemaker: { en: 'homemaker', ta: 'இல்லத்தரசி' },
  farmer: { en: 'farmer', ta: 'விவசாயி' },
  rural_worker: { en: 'rural/daily wage worker', ta: 'கிராமப்புற/தினக்கூலி தொழிலாளி' },
  self_employed: { en: 'self-employed/small business', ta: 'சுய தொழில்/சிறு வணிகர்' },
  salaried: { en: 'salaried employee', ta: 'சம்பள ஊழியர்' },
  unemployed: { en: 'job seeker', ta: 'வேலை தேடுபவர்' },
};

/**
 * Evaluates a single scheme against the user's 4 inputs and builds simple
 * bilingual explanations for both matched and unmatched states.
 */
export function evaluateScheme(scheme, profile) {
  const rules = scheme.eligibility_rules;
  const age = Number(profile.age);
  const gender = profile.gender;
  const occupations = Array.isArray(profile.occupations) ? profile.occupations : [];
  const income = profile.income;

  const reasons = { en: [], ta: [] };
  const gaps = { en: [], ta: [] };

  // 1. Age check
  const ageOk = age >= rules.min_age && age <= rules.max_age;
  if (ageOk) {
    if (rules.max_age >= 95) {
      reasons.en.push(`Age ${age} meets the ${rules.min_age}+ requirement`);
      reasons.ta.push(`உங்கள் வயது ${age} (${rules.min_age}+ தகுதிக்கு ஏற்ப)`);
    } else {
      reasons.en.push(`Age ${age} is within ${rules.min_age}–${rules.max_age} years`);
      reasons.ta.push(`உங்கள் வயது ${age} (${rules.min_age}–${rules.max_age} வயதுக்குள்)`);
    }
  } else {
    if (rules.max_age >= 95) {
      gaps.en.push(`Age ${rules.min_age}+`);
      gaps.ta.push(`வயது ${rules.min_age}+`);
    } else {
      gaps.en.push(`Age ${rules.min_age}–${rules.max_age}`);
      gaps.ta.push(`வயது ${rules.min_age}–${rules.max_age}`);
    }
  }

  // 2. Gender check
  const genderOk = rules.genders.includes(gender);
  if (genderOk) {
    if (rules.genders.length === 3) {
      reasons.en.push('Open to all genders');
      reasons.ta.push('அனைத்துப் பாலினத்தவருக்கும் பொருந்தும்');
    } else {
      const labelEn = GENDER_LABELS[gender]?.en || gender;
      const labelTa = GENDER_LABELS[gender]?.ta || gender;
      reasons.en.push(`Eligible category: ${labelEn}`);
      reasons.ta.push(`தகுதியான பிரிவு: ${labelTa}`);
    }
  } else {
    const allowedEn = rules.genders.map((g) => GENDER_LABELS[g]?.en || g).join(' / ');
    const allowedTa = rules.genders.map((g) => GENDER_LABELS[g]?.ta || g).join(' / ');
    gaps.en.push(`For ${allowedEn}`);
    gaps.ta.push(`${allowedTa} மட்டும்`);
  }

  // 3. Occupation / Status check
  const matchedOccupations = occupations.filter((occ) => rules.occupations.includes(occ));
  const occOk = rules.occupations.length === 8 || matchedOccupations.length > 0;
  if (occOk) {
    if (rules.occupations.length === 8) {
      reasons.en.push('Open to all occupations');
      reasons.ta.push('அனைத்துத் தொழில்களுக்கும் பொருந்தும்');
    } else {
      const firstOcc = matchedOccupations[0];
      reasons.en.push(`Matches your ${OCCUPATION_LABELS[firstOcc]?.en || firstOcc} status`);
      reasons.ta.push(`உங்கள் ${OCCUPATION_LABELS[firstOcc]?.ta || firstOcc} நிலையுடன் பொருந்துகிறது`);
    }
  } else {
    const neededEn = rules.occupations
      .slice(0, 2)
      .map((o) => OCCUPATION_LABELS[o]?.en || o)
      .join(' or ');
    const neededTa = rules.occupations
      .slice(0, 2)
      .map((o) => OCCUPATION_LABELS[o]?.ta || o)
      .join(' அல்லது ');
    gaps.en.push(neededEn);
    gaps.ta.push(neededTa);
  }

  // 4. Income check
  const userIncomeRank = INCOME_ORDER[income] ?? 4;
  const maxIncomeRank = INCOME_ORDER[rules.max_income_bracket] ?? 4;
  const incomeOk = userIncomeRank <= maxIncomeRank;
  if (incomeOk) {
    const cap = INCOME_CAP_LABELS[rules.max_income_bracket];
    reasons.en.push(
      rules.max_income_bracket === 'above_5l'
        ? 'No family income limit'
        : `Fits ${cap.en}`,
    );
    reasons.ta.push(
      rules.max_income_bracket === 'above_5l'
        ? 'வருமான உச்சவரம்பு இல்லை'
        : `${cap.ta} பொருந்துகிறது`,
    );
  } else {
    const cap = INCOME_CAP_LABELS[rules.max_income_bracket];
    gaps.en.push(cap.en);
    gaps.ta.push(cap.ta);
  }

  const eligible = ageOk && genderOk && occOk && incomeOk;

  return {
    scheme,
    eligible,
    reasons,
    gaps,
    matchScore: [ageOk, genderOk, occOk, incomeOk].filter(Boolean).length,
  };
}

export function matchSchemes(schemes, profile) {
  const evaluated = schemes.map((scheme) => evaluateScheme(scheme, profile));
  const matched = evaluated.filter((item) => item.eligible);
  const others = evaluated
    .filter((item) => !item.eligible)
    .sort((a, b) => b.matchScore - a.matchScore);

  return { matched, others };
}
