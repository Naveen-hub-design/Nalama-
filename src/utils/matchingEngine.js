export const INCOME_ORDER = {
  below_1l: 1,
  '1l_to_2_5l': 2,
  '2_5l_to_5l': 3,
  above_5l: 4,
};

const INCOME_CAP_LABELS = {
  below_1l: {
    en: 'family income below ₹1 lakh/year',
    ta: 'ஆண்டு வருமானம் ₹1 லட்சத்திற்குள்',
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
  other: { en: 'other / transgender', ta: 'மற்றவை / திருநங்கை' },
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
 * Conditional follow-up questions shown ONLY when a scheme needs extra facts
 * beyond Age, Gender, Occupation, and Income.
 */
export const FOLLOW_UP_QUESTIONS = {
  tn_resident: {
    id: 'tn_resident',
    label: {
      en: 'Are you a permanent resident of Tamil Nadu?',
      ta: 'நீங்கள் தமிழ்நாட்டில் நிரந்தரமாக வசிப்பவரா?',
    },
    options: [
      { value: 'yes', en: 'Yes', ta: 'ஆம்' },
      { value: 'no', en: 'No', ta: 'இல்லை' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm Tamil Nadu residency', ta: 'தமிழ்நாடு வசிப்பை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Tamil Nadu resident', ta: 'தமிழ்நாடு வசிப்பாளர்' };
      return { status: 'fail', en: 'Requires Tamil Nadu residency', ta: 'தமிழ்நாடு வசிப்பு அவசியம்' };
    },
  },
  rural_resident: {
    id: 'rural_resident',
    label: {
      en: 'Do you live in a rural Village Panchayat area?',
      ta: 'நீங்கள் கிராம ஊராட்சிப் பகுதியில் வசிக்கிறீர்களா?',
    },
    options: [
      { value: 'yes', en: 'Yes (Rural Panchayat)', ta: 'ஆம் (கிராம ஊராட்சி)' },
      { value: 'no', en: 'No (Town / City)', ta: 'இல்லை (நகரம்)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm rural Village Panchayat residence', ta: 'கிராம ஊராட்சி வசிப்பை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Lives in a rural Village Panchayat', ta: 'கிராம ஊராட்சியில் வசிக்கிறார்' };
      return { status: 'fail', en: 'For rural Village Panchayat residents only', ta: 'கிராம ஊராட்சி வசிப்பாளர்களுக்கு மட்டுமே' };
    },
  },
  kmut_exclusions: {
    id: 'kmut_exclusions',
    label: {
      en: 'For KMUT: Woman head of family, power <3,600 units/yr, land ≤5 ac wet / ≤10 ac dry, no govt job or private car?',
      ta: 'KMUT: குடும்பத் தலைவி, மின்சாரம் <3,600 யூனிட், நிலம் ≤5 நன்செய் / ≤10 புன்செய், அரசு வேலை / கார் இல்லையா?',
    },
    options: [
      { value: 'yes', en: 'Yes, all apply', ta: 'ஆம், அனைத்தும் பொருந்தும்' },
      { value: 'no', en: 'No / excluded', ta: 'இல்லை / விலக்கு உள்ளது' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm KMUT household exclusions (electricity, land, car, govt job)', ta: 'KMUT குடும்ப விலக்கு விதிகளை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Meets KMUT household exclusion checks (self-declared)', ta: 'KMUT குடும்ப விலக்கு விதிகளுக்குப் பொருந்துகிறது (சுய அறிவிப்பு)' };
      return { status: 'fail', en: 'Does not meet KMUT household criteria', ta: 'KMUT குடும்பத் தகுதி விதிகளுக்குப் பொருந்தவில்லை' };
    },
  },
  school_history_6_12: {
    id: 'school_history_6_12',
    label: {
      en: 'Did you study Classes 6–12 in a TN Govt or Govt-Aided (Tamil medium) school?',
      ta: '6–12 ஆம் வகுப்பு வரை TN அரசு அல்லது அரசு உதவி பெறும் (தமிழ் வழி) பள்ளியில் படித்தீர்களா?',
    },
    options: [
      { value: 'yes', en: 'Yes (Govt / Aided TM)', ta: 'ஆம் (அரசு / உதவி பெறும் தமிழ் வழி)' },
      { value: 'no', en: 'No (Private school)', ta: 'இல்லை (தனியார் பள்ளி)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm Classes 6–12 Govt/Aided school history', ta: '6–12 அரசு / உதவி பெறும் பள்ளிப் படிப்பை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Studied Classes 6–12 in Govt/Aided (TM) school', ta: '6–12 அரசு / உதவி பெறும் (தமிழ் வழி) பள்ளியில் படித்தார்' };
      return { status: 'fail', en: 'Requires Classes 6–12 in TN Govt/Aided (TM) school', ta: '6–12 TN அரசு / உதவி பெறும் (தமிழ் வழி) பள்ளி அவசியம்' };
    },
  },
  course_mode: {
    id: 'course_mode',
    label: {
      en: 'Is your current UG / Diploma / ITI course regular (full-time on campus)?',
      ta: 'தற்போதைய கல்லூரி / டிப்ளமோ / ITI படிப்பு வழக்கமான (Regular) படிப்பா?',
    },
    options: [
      { value: 'yes', en: 'Yes (Regular)', ta: 'ஆம் (Regular)' },
      { value: 'no', en: 'No (Distance / Open)', ta: 'இல்லை (தொலைதூரக் கல்வி)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm regular (non-distance) course mode', ta: 'வழக்கமான (Regular) படிப்பை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Enrolled in regular higher education course', ta: 'வழக்கமான உயர்கல்விப் படிப்பில் உள்ளார்' };
      return { status: 'fail', en: 'Distance / Open University courses are excluded', ta: 'தொலைதூர / திறந்தநிலைப் படிப்புகளுக்கு விலக்கு' };
    },
  },
  college_type: {
    id: 'college_type',
    label: {
      en: 'Are you currently studying in a TN Govt or Govt-Aided college / ITI / polytechnic?',
      ta: 'தற்போது TN அரசு அல்லது அரசு உதவி பெறும் கல்லூரி / ITI / பாலிடெக்னிக்கில் படிக்கிறீர்களா?',
    },
    options: [
      { value: 'yes', en: 'Yes (Govt / Aided)', ta: 'ஆம் (அரசு / உதவி பெறும்)' },
      { value: 'no', en: 'No (Private unaided)', ta: 'இல்லை (தனியார் சுயநிதி)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm Govt or Govt-Aided college enrollment', ta: 'அரசு / உதவி பெறும் கல்லூரி சேர்க்கையை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Enrolled in Govt/Aided higher education institution', ta: 'அரசு / உதவி பெறும் கல்லூரியில் படிக்கிறார்' };
      return { status: 'fail', en: 'For Govt/Aided college students only', ta: 'அரசு / உதவி பெறும் கல்லூரி மாணவர்களுக்கு மட்டுமே' };
    },
  },
  year_of_study: {
    id: 'year_of_study',
    label: {
      en: 'Which year of study are you in?',
      ta: 'எத்தனையாவது ஆண்டில் படிக்கிறீர்கள்?',
    },
    options: [
      { value: 'yr_1_2', en: '1st or 2nd year', ta: '1 அல்லது 2 ஆம் ஆண்டு' },
      { value: 'yr_3_4_missed', en: '3rd/4th yr (missed earlier)', ta: '3/4 ஆம் ஆண்டு (முன்பு விடுபட்டவர்)' },
      { value: 'other', en: 'Already received / Other', ta: 'ஏற்கனவே பெற்றவர் / பிற' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm current year of study', ta: 'படிப்பு ஆண்டை உறுதிப்படுத்தவும்' };
      if (answer === 'yr_1_2' || answer === 'yr_3_4_missed') return { status: 'pass', en: 'Matches Vetri Laptop target year cohort', ta: 'வெற்றி மடிக்கணினி இலக்கு ஆண்டுடன் பொருந்துகிறது' };
      return { status: 'fail', en: 'Target cohort is 1st/2nd yr (or missed 3rd/4th yr)', ta: 'இலக்குப் பிரிவு 1/2 ஆம் ஆண்டு (அல்லது விடுபட்ட 3/4 ஆம் ஆண்டு)' };
    },
  },
  cmchis_income_confirm: {
    id: 'cmchis_income_confirm',
    label: {
      en: 'For CMCHIS: Is your annual family income below ₹1.20 lakh (or ₹2.50 lakh under revised announcement)?',
      ta: 'CMCHIS: குடும்ப ஆண்டு வருமானம் ₹1.20 லட்சம் (அல்லது புதிய அறிவிப்பின்படி ₹2.50 லட்சம்) கீழ் உள்ளதா?',
    },
    options: [
      { value: 'below_1_2', en: 'Below ₹1.20 lakh', ta: '₹1.20 லட்சத்திற்குக் கீழ்' },
      { value: '1_2_to_2_5', en: '₹1.20L – ₹2.50L (verify G.O.)', ta: '₹1.20–₹2.50 ல. (அரசாணை சரிபார்)' },
      { value: 'above_2_5', en: 'Above ₹2.50 lakh', ta: '₹2.50 லட்சத்திற்கு மேல்' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm exact income bracket (conflicting ₹1.20L vs ₹2.50L sources)', ta: 'வருமான வரம்பை உறுதிப்படுத்தவும் (₹1.20 ல. / ₹2.50 ல. வேறுபாடு)' };
      if (answer === 'below_1_2') return { status: 'pass', en: 'Meets both legacy ₹1.20L and revised ₹2.50L thresholds', ta: '₹1.20 ல. மற்றும் ₹2.50 ல. ஆகிய இரு வரம்புகளுக்கும் பொருந்துகிறது' };
      if (answer === '1_2_to_2_5') return { status: 'missing', en: 'Within ₹2.50L announcement, but confirm current G.O. at district center (G.O. 560 lists ₹1.20L)', ta: '₹2.50 ல. அறிவிப்புக்குள் உள்ளது; ஆனால் மாவட்ட மையத்தில் அரசாணையை உறுதிப்படுத்தவும்' };
      return { status: 'fail', en: 'Above ₹2.50 lakh ceiling', ta: '₹2.50 லட்சம் வரம்பிற்கு மேல்' };
    },
  },
  goat_land_livestock: {
    id: 'goat_land_livestock',
    label: {
      en: 'Do you have NO agricultural land, NO major livestock, and no prior govt goat-scheme benefit?',
      ta: 'விவசாய நிலம், பெரிய கால்நடைகள் மற்றும் முந்தைய ஆடு வளர்ப்புத் திட்டப் பலன் இல்லையா?',
    },
    options: [
      { value: 'yes', en: 'Yes (eligible)', ta: 'ஆம் (தகுதியானவர்)' },
      { value: 'no', en: 'No (own land/livestock)', ta: 'இல்லை (நிலம்/கால்நடை உள்ளது)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm no agricultural land, no major livestock & no prior benefit', ta: 'நிலம், கால்நடை மற்றும் முந்தைய பலன் இல்லை என்பதை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Meets landless / no-livestock condition', ta: 'நிலமற்ற / கால்நடை இல்லாத நிபந்தனைக்குப் பொருந்துகிறது' };
      return { status: 'fail', en: 'For landless women without existing major livestock', ta: 'விவசாய நிலம் / பெரிய கால்நடை இல்லாத பெண்களுக்கு மட்டுமே' };
    },
  },
  housing_condition_land: {
    id: 'housing_condition_land',
    label: {
      en: 'Do you live in a kutcha/hut house (no pucca concrete house) with house-site patta?',
      ta: 'கான்கிரீட் வீடு இல்லாமல் குடிசை/தற்காலிக வீட்டில் வசிக்கிறீர்களா (வீட்டு மனை பட்டா உள்ளதா)?',
    },
    options: [
      { value: 'yes', en: 'Yes (kutcha + patta)', ta: 'ஆம் (குடிசை + பட்டா)' },
      { value: 'no', en: 'No (have pucca house)', ta: 'இல்லை (கான்கிரீட் வீடு உள்ளது)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm current kutcha house condition & house-site patta', ta: 'குடிசை வீட்டு நிலை & வீட்டு மனை பட்டாவை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Lives in kutcha house with site proof (pending BDO survey)', ta: 'குடிசை வீட்டில் வசிக்கிறார் (BDO கள ஆய்வுக்குட்பட்டது)' };
      return { status: 'fail', en: 'Existing pucca house owners are excluded', ta: 'கான்கிரீட் வீடு உள்ளவர்களுக்கு விலக்கு' };
    },
  },
  farmer_land_records: {
    id: 'farmer_land_records',
    label: {
      en: 'Does your family own cultivable agricultural land recorded in Patta/Chitta/Adangal?',
      ta: 'உங்கள் குடும்பம் பெயரில் பட்டா/சிட்டா/அடங்கலில் பதிவு செய்யப்பட்ட விவசாய நிலம் உள்ளதா?',
    },
    options: [
      { value: 'yes', en: 'Yes (own land records)', ta: 'ஆம் (பட்டா/சிட்டா உள்ளது)' },
      { value: 'no', en: 'No (landless / tenant)', ta: 'இல்லை (குத்தகை / நிலமற்றவர்)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm cultivable land ownership & Patta/Chitta records', ta: 'சாகுபடி நில உரிமை & பட்டா/சிட்டா ஆவணங்களை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Family holds recorded cultivable agricultural land', ta: 'பதிவு செய்யப்பட்ட விவசாய நிலம் உள்ளது' };
      return { status: 'fail', en: 'PM-KISAN requires recorded cultivable land ownership', ta: 'PM-KISAN-க்கு சொந்த விவசாய நிலம் அவசியம்' };
    },
  },
  pm_kisan_exclusions: {
    id: 'pm_kisan_exclusions',
    label: {
      en: 'Confirm NO income tax payer, govt officer, pension ≥₹10k, or registered doctor/engineer/lawyer/CA in family?',
      ta: 'குடும்பத்தில் வருமான வரி செலுத்துவோர், அரசு அதிகாரி, ₹10,000+ ஓய்வூதியதாரர் அல்லது மருத்துவர்/வழக்கறிஞர்/CA இல்லையா?',
    },
    options: [
      { value: 'yes', en: 'None in family', ta: 'யாருமில்லை' },
      { value: 'no', en: 'Yes, applies to family', ta: 'ஆம், குடும்பத்தில் உள்ளனர்' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm PM-KISAN higher-income/tax/govt exclusions', ta: 'PM-KISAN வருமான வரி / அரசு ஊழியர் விலக்குகளை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'No PM-KISAN exclusion categories reported', ta: 'PM-KISAN விலக்குப் பிரிவுகள் எதுவும் இல்லை' };
      return { status: 'fail', en: 'Excluded under PM-KISAN higher economic status rules', ta: 'PM-KISAN பொருளாதார விலக்கு விதிகளின் கீழ் தகுதியற்றவர்' };
    },
  },
  business_purpose: {
    id: 'business_purpose',
    label: {
      en: 'Is the loan for a non-farm business (manufacturing, shop, service, or allied agri like dairy/poultry)?',
      ta: 'இந்தக் கடன் வணிகம் / உற்பத்தி / சேவை அல்லது பால்/கோழி போன்ற வேளாண் சார்பு தொழிலுக்கா?',
    },
    options: [
      { value: 'yes', en: 'Yes (eligible business)', ta: 'ஆம் (தகுதியான தொழில்)' },
      { value: 'no', en: 'No (crop farming / personal)', ta: 'இல்லை (பயிர் / தனிப்பட்ட தேவை)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm eligible enterprise type & loan purpose', ta: 'தகுதியான தொழில் வகை & கடன் நோக்கத்தை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Eligible enterprise sector (subject to lender assessment)', ta: 'தகுதியான தொழில் பிரிவு (வங்கி மதிப்பீட்டிற்குட்பட்டது)' };
      return { status: 'fail', en: 'MUDRA excludes personal & pure crop-farming loans', ta: 'முத்ரா தனிப்பட்ட / நேரடி பயிர் கடன்களுக்குப் பொருந்தாது' };
    },
  },
  mudra_tarun_plus: {
    id: 'mudra_tarun_plus',
    label: {
      en: 'Which loan size do you need? (Tarun Plus ₹10L–₹20L requires prior repaid Tarun loan)',
      ta: 'எவ்வளவு கடன் தேவை? (தருண் பிளஸ் ₹10L–₹20L-க்கு முந்தைய தருண் கடன் முடித்திருக்க வேண்டும்)',
    },
    options: [
      { value: 'standard', en: 'Up to ₹10 lakh', ta: '₹10 லட்சம் வரை' },
      { value: 'tarun_plus_ok', en: '₹10L–₹20L (repaid Tarun)', ta: '₹10L–₹20L (தருண் முடித்தது)' },
      { value: 'tarun_plus_no', en: '₹10L–₹20L (no prior Tarun)', ta: '₹10L–₹20L (முந்தைய கடன் இல்லை)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm target MUDRA category (Shishu/Kishore/Tarun/Tarun Plus)', ta: 'முத்ரா கடன் பிரிவை உறுதிப்படுத்தவும்' };
      if (answer === 'standard') return { status: 'pass', en: 'Eligible for Shishu / Kishore / Tarun (up to ₹10L)', ta: 'சிசு / கிஷோர் / தருண் (₹10L வரை) பிரிவுக்குப் பொருந்தும்' };
      if (answer === 'tarun_plus_ok') return { status: 'pass', en: 'Eligible for Tarun Plus (₹10L–₹20L) pending bank check', ta: 'தருண் பிளஸ் (₹10L–₹20L) பிரிவுக்குப் பொருந்தும்' };
      return { status: 'fail', en: 'Tarun Plus requires a previously repaid Tarun loan (apply up to ₹10L instead)', ta: 'தருண் பிளஸுக்கு முந்தைய தருண் கடன் முடித்திருக்க வேண்டும்' };
    },
  },
  senior_destitute_bpl: {
    id: 'senior_destitute_bpl',
    label: {
      en: 'For Old Age Pension: Are you destitute (no independent income) and in a BPL household?',
      ta: 'முதியோர் ஓய்வூதியம்: சுய வருமானம் இல்லாத ஆதரவற்றவர் மற்றும் BPL குடும்பத்தைச் சேர்ந்தவரா?',
    },
    options: [
      { value: 'yes', en: 'Yes (destitute & BPL)', ta: 'ஆம் (ஆதரவற்றவர் & BPL)' },
      { value: 'no', en: 'No', ta: 'இல்லை' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm destitute / BPL status for Old Age Pension', ta: 'ஆதரவற்ற / BPL நிலையை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Meets destitute / BPL requirement (pending revenue verification)', ta: 'ஆதரவற்ற / BPL தகுதிக்குப் பொருந்துகிறது' };
      return { status: 'fail', en: 'OAP requires destitute / BPL status', ta: 'முதியோர் ஓய்வூதியத்திற்கு ஆதரவற்ற / BPL நிலை அவசியம்' };
    },
  },
  disability_udid: {
    id: 'disability_udid',
    label: {
      en: 'Do you hold a valid UDID / Disability Card (40%+ for specific conditions or 75%+ severe)?',
      ta: 'செல்லுபடியாகும் UDID / மாற்றுத்திறனாளி அட்டை (40%+ சிறப்புப் பிரிவு அல்லது 75%+ கடுமையான பாதிப்பு) உள்ளதா?',
    },
    options: [
      { value: 'yes', en: 'Yes (valid UDID)', ta: 'ஆம் (UDID உள்ளது)' },
      { value: 'no', en: 'No', ta: 'இல்லை' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm valid UDID / disability percentage', ta: 'UDID அட்டை & மாற்றுத்திறன் சதவீதத்தை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Holds valid UDID card (tier confirmed by DDAWO)', ta: 'செல்லுபடியாகும் UDID அட்டை உள்ளது' };
      return { status: 'fail', en: 'Requires valid UDID / Disability ID card', ta: 'UDID / மாற்றுத்திறனாளி அடையாள அட்டை அவசியம்' };
    },
  },
  sc_st_community: {
    id: 'sc_st_community',
    label: {
      en: 'Do you belong to SC, SCA, ST, or SCC (Adi Dravidar Converted Christian) community?',
      ta: 'நீங்கள் SC, SCA, ST அல்லது SCC சமூகப் பிரிவைச் சேர்ந்தவரா?',
    },
    options: [
      { value: 'yes', en: 'Yes (SC/SCA/ST/SCC)', ta: 'ஆம் (SC/SCA/ST/SCC)' },
      { value: 'no', en: 'No', ta: 'இல்லை' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm SC / SCA / ST / SCC community', ta: 'SC / SCA / ST / SCC பிரிவை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Matches SC / SCA / ST / SCC scholarship category', ta: 'SC / SCA / ST / SCC பிரிவுடன் பொருந்துகிறது' };
      return { status: 'fail', en: 'Dedicated to SC / SCA / ST / SCC students', ta: 'SC / SCA / ST / SCC மாணவர்களுக்கு மட்டுமே' };
    },
  },
  bc_mbc_dnc_community: {
    id: 'bc_mbc_dnc_community',
    label: {
      en: 'Do you belong to BC, MBC, or DNC community (TN native)?',
      ta: 'நீங்கள் தமிழ்நாட்டைச் சேர்ந்த BC, MBC அல்லது DNC பிரிவைச் சேர்ந்தவரா?',
    },
    options: [
      { value: 'yes', en: 'Yes (BC/MBC/DNC)', ta: 'ஆம் (BC/MBC/DNC)' },
      { value: 'no', en: 'No', ta: 'இல்லை' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm BC / MBC / DNC community', ta: 'BC / MBC / DNC பிரிவை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Matches BC / MBC / DNC scholarship category', ta: 'BC / MBC / DNC பிரிவுடன் பொருந்துகிறது' };
      return { status: 'fail', en: 'Dedicated to BC / MBC / DNC students', ta: 'BC / MBC / DNC மாணவர்களுக்கு மட்டுமே' };
    },
  },
  pmay_urban_no_house: {
    id: 'pmay_urban_no_house',
    label: {
      en: 'For PMAY-U 2.0: Urban resident, income ≤₹9L, NO pucca house in India, and no housing benefit in 20 yrs?',
      ta: 'PMAY-U 2.0: நகர்ப்புற வசிப்பு, வருமானம் ≤₹9L, சொந்த கான்கிரீட் வீடு இல்லை, 20 ஆண்டில் அரசு உதவி இல்லை?',
    },
    options: [
      { value: 'yes', en: 'Yes, all apply', ta: 'ஆம், அனைத்தும் பொருந்தும்' },
      { value: 'no', en: 'No / own pucca house', ta: 'இல்லை / வீடு உள்ளது' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm urban residency, income ≤₹9L & no pucca house', ta: 'நகர்ப்புற வசிப்பு & சொந்த வீடு இல்லை என்பதை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Meets PMAY-U 2.0 urban first-home criteria', ta: 'PMAY-U 2.0 நகர்ப்புறத் தகுதிக்குப் பொருந்துகிறது' };
      return { status: 'fail', en: 'Requires urban residence & no existing pucca house in India', ta: 'நகர்ப்புற வசிப்பு & கான்கிரீட் வீடு இல்லாத நிலை அவசியம்' };
    },
  },
  land_patta_need: {
    id: 'land_patta_need',
    label: {
      en: 'Do you need Tamil Nadu land records (Patta/Chitta/Adangal) or a Patta name transfer?',
      ta: 'தமிழ்நாடு நில ஆவணங்கள் (பட்டா/சிட்டா/அடங்கல்) அல்லது பட்டா மாற்றச் சேவை தேவையா?',
    },
    options: [
      { value: 'yes', en: 'Yes (land service)', ta: 'ஆம் (நிலச் சேவை)' },
      { value: 'no', en: 'No', ta: 'இல்லை' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm if you need Patta / Chitta administrative service', ta: 'பட்டா / சிட்டா நிர்வாகச் சேவை தேவையா என்பதைத் தெரிவிக்கவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Administrative land-record service (not a cash grant)', ta: 'நிர்வாக நில ஆவணச் சேவை (ரொக்கத் திட்டம் அல்ல)' };
      return { status: 'fail', en: 'Land-record administrative service not needed', ta: 'நில ஆவணச் சேவை தேவையில்லை' };
    },
  },
  is_pregnant_1st_2nd_birth: {
    id: 'is_pregnant_1st_2nd_birth',
    label: {
      en: 'For MRMBS: Is this a 1st or 2nd pregnancy registered (or to be registered) on PICME?',
      ta: 'MRMBS: இது 1 அல்லது 2 ஆவது கர்ப்பமா மற்றும் PICME-இல் பதிவு செய்யப்பட்டுள்ளதா / செய்ய உள்ளீர்களா?',
    },
    options: [
      { value: 'yes', en: 'Yes (1st/2nd + PICME)', ta: 'ஆம் (1/2 + PICME)' },
      { value: 'no', en: 'No / 3rd+ birth', ta: 'இல்லை / 3+ பிறப்பு' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm 1st/2nd live birth & PICME registration', ta: '1/2 ஆவது பிறப்பு & PICME பதிவை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Meets MRMBS birth-order & PICME requirement', ta: 'MRMBS பிறப்பு எண்ணிக்கை & PICME தகுதிக்குப் பொருந்துகிறது' };
      return { status: 'fail', en: 'MRMBS applies only to first two live births with PICME registration', ta: 'MRMBS முதல் இரண்டு உயிர் பிறப்புகளுக்கு மட்டுமே' };
    },
  },
  pmfby_notified_crop: {
    id: 'pmfby_notified_crop',
    label: {
      en: 'For PMFBY: Are you growing a notified crop in a notified TN area (loanee or non-loanee)?',
      ta: 'PMFBY: அறிவிக்கப்பட்ட தமிழ்நாடு பகுதியில் அறிவிக்கப்பட்ட பயிர் சாகுபடி செய்கிறீர்களா?',
    },
    options: [
      { value: 'yes', en: 'Yes (notified crop)', ta: 'ஆம் (அறிவிக்கப்பட்ட பயிர்)' },
      { value: 'no', en: 'No / not sure', ta: 'இல்லை / தெரியாது' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm notified crop & seasonal cut-off date', ta: 'அறிவிக்கப்பட்ட பயிர் & கடைசித் தேதியை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Grows notified crop eligible for PMFBY enrollment', ta: 'PMFBY காப்பீட்டுக்குத் தகுதியான அறிவிக்கப்பட்ட பயிர்' };
      return { status: 'fail', en: 'PMFBY covers only notified crops in notified seasonal areas', ta: 'அறிவிக்கப்பட்ட பயிர் / பகுதிகளுக்கு மட்டுமே PMFBY பொருந்தும்' };
    },
  },
  employment_exchange_5yr: {
    id: 'employment_exchange_5yr',
    label: {
      en: 'Is your TN Employment Exchange live registration active ≥5 years (≥1 year if differently abled)?',
      ta: 'TN வேலைவாய்ப்பு அலுவலகப் பதிவு ≥5 ஆண்டுகளாக (மாற்றுத்திறனாளி ≥1 ஆண்டு) புதுப்பிக்கப்பட்டு உள்ளதா?',
    },
    options: [
      { value: 'yes', en: 'Yes (active live register)', ta: 'ஆம் (நடப்பு பதிவு உள்ளது)' },
      { value: 'no', en: 'No (<5 yrs / lapsed)', ta: 'இல்லை (<5 ஆண்டு / புதுப்பிக்கவில்லை)' },
    ],
    evaluate: (answer) => {
      if (!hasFollowUpAnswer(answer)) return { status: 'missing', en: 'Confirm active Employment Exchange waiting period (5 yrs general / 1 yr PWD)', ta: 'வேலைவாய்ப்பு அலுவலகப் பதிவுக் காலத்தை உறுதிப்படுத்தவும்' };
      if (answer === 'yes') return { status: 'pass', en: 'Meets Employment Exchange waiting period (verify income ≤₹72,000 for general)', ta: 'வேலைவாய்ப்பு அலுவலகப் பதிவுக் காலத்திற்குப் பொருந்துகிறது' };
      return { status: 'fail', en: 'Requires live Employment Exchange register (5 yrs general / 1 yr PWD)', ta: 'நடப்பு வேலைவாய்ப்புப் பதிவு அவசியம் (5 ஆ. பொது / 1 ஆ. மாற்றுத்திறனாளி)' };
    },
  },
};

/**
 * Builds a deterministic, plain-language EN/TA explanation summarizing
 * matched conditions, failed mandatory conditions, and missing info.
 */
function buildSummaryExplanation({ eligibilityState, scheme, matchedCount, failed, missing }) {
  const isConflict = scheme?.verification_status === 'conflicting_sources';

  if (eligibilityState === 'appears_ineligible') {
    const failedEn = failed.en.join('; ');
    const failedTa = failed.ta.join('; ');
    return {
      en: matchedCount > 0
        ? `Some criteria match, but this appears ineligible because: ${failedEn}.`
        : `This appears ineligible based on the mandatory condition(s): ${failedEn}.`,
      ta: matchedCount > 0
        ? `சில விதிகள் பொருந்தினாலும், இந்தக் கட்டாயக் காரணம் காரணமாகத் தகுதியற்றதாகத் தெரிகிறது: ${failedTa}.`
        : `இந்தக் கட்டாய விதி(கள்) பூர்த்தியாகாததால் தகுதியற்றதாகத் தெரிகிறது: ${failedTa}.`,
    };
  }

  if (eligibilityState === 'more_info_required') {
    if (isConflict && missing.en.length === 0) {
      return {
        en: 'Your details match the known baseline rules, but official published sources conflict. Confirm directly with the department before relying on eligibility.',
        ta: 'உங்கள் விவரங்கள் அடிப்படை விதிகளுடன் பொருந்துகின்றன; ஆனால் அதிகாரப்பூர்வ ஆதாரங்களில் வேறுபாடு உள்ளது. துறையில் நேரடியாக உறுதிப்படுத்தவும்.',
      };
    }
    const missingEn = missing.en.join('; ');
    const missingTa = missing.ta.join('; ');
    return {
      en: matchedCount > 0
        ? `Your available details match the known requirements. However, we still need to confirm: ${missingEn}.`
        : `More information is needed before determining preliminary eligibility: ${missingEn}.`,
      ta: matchedCount > 0
        ? `தற்போதுள்ள விவரங்கள் தெரிந்த விதிகளுடன் பொருந்துகின்றன. இருப்பினும், இதை உறுதிப்படுத்த வேண்டும்: ${missingTa}.`
        : `முதற்கட்ட தகுதியை அறியக் கூடுதல் தகவல் தேவை: ${missingTa}.`,
    };
  }

  return {
    en: 'All checked preliminary criteria match based on your answers. Final approval is determined by the relevant government department.',
    ta: 'உங்கள் பதில்களின் அடிப்படையில் சரிபார்க்கப்பட்ட முதற்கட்ட விதிகள் அனைத்தும் பொருந்துகின்றன. இறுதி ஒப்புதலைச் சம்பந்தப்பட்ட அரசுத் துறையே வழங்கும்.',
  };
}

function hasFollowUpAnswer(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  return false;
}

/**
 * Evaluates a scheme using the 4-step profile + conditional follow-ups.
 * Distinguishes pass / fail / missing strictly (missing is NEVER treated as pass or fail).
 * Never returns a definitive approval; returns one of 3 states:
 *   - "likely_eligible"
 *   - "more_info_required"
 *   - "appears_ineligible"
 */
export function evaluateScheme(scheme, profile = {}, followUps = {}) {
  const rules = scheme.eligibility_rules;
  const rawAge = profile?.age;
  const isBlankString = typeof rawAge === 'string' && rawAge.trim() === '';
  const ageProvided =
    rawAge !== null &&
    rawAge !== undefined &&
    !isBlankString &&
    typeof rawAge !== 'boolean' &&
    Number.isFinite(Number(rawAge));
  const age = ageProvided ? Number(rawAge) : NaN;
  const gender = profile?.gender || '';
  const occupations = Array.isArray(profile?.occupations) ? profile.occupations : [];
  const income = profile?.income || '';

  const reasons = { en: [], ta: [] };
  const gaps = { en: [], ta: [] };
  const missingReasons = { en: [], ta: [] };
  const pendingFollowUps = [];

  let anyBaseFail = false;
  let anyBaseMissing = false;

  // 1. Age check (strict pass / fail / missing)
  let ageStatus = 'missing';
  if (!ageProvided) {
    anyBaseMissing = true;
    missingReasons.en.push('Provide your age');
    missingReasons.ta.push('உங்கள் வயதை உள்ளிடவும்');
  } else if (age >= rules.min_age && age <= rules.max_age) {
    ageStatus = 'pass';
    if (rules.max_age >= 95) {
      reasons.en.push(`Age ${age} meets the ${rules.min_age}+ requirement`);
      reasons.ta.push(`உங்கள் வயது ${age} (${rules.min_age}+ தகுதிக்கு ஏற்ப)`);
    } else {
      reasons.en.push(`Age ${age} is within ${rules.min_age}–${rules.max_age} years`);
      reasons.ta.push(`உங்கள் வயது ${age} (${rules.min_age}–${rules.max_age} வயதுக்குள்)`);
    }
  } else {
    ageStatus = 'fail';
    anyBaseFail = true;
    if (rules.max_age >= 95) {
      gaps.en.push(`Age ${rules.min_age}+`);
      gaps.ta.push(`வயது ${rules.min_age}+`);
    } else {
      gaps.en.push(`Age ${rules.min_age}–${rules.max_age}`);
      gaps.ta.push(`வயது ${rules.min_age}–${rules.max_age}`);
    }
  }

  // 2. Gender check (strict pass / fail / missing)
  let genderStatus = 'missing';
  if (!gender) {
    anyBaseMissing = true;
    missingReasons.en.push('Select your gender');
    missingReasons.ta.push('உங்கள் பாலினத்தைத் தேர்வு செய்யவும்');
  } else if (rules.genders.includes(gender)) {
    genderStatus = 'pass';
    if (rules.genders.length === 3) {
      reasons.en.push('Open to all genders');
      reasons.ta.push('அனைத்துப் பாலினத்தவருக்கும் பொருந்தும்');
    } else {
      const labelEn = GENDER_LABELS[gender]?.en || gender;
      const labelTa = GENDER_LABELS[gender]?.ta || gender;
      reasons.en.push(`Category matches: ${labelEn}`);
      reasons.ta.push(`பிரிவு பொருந்துகிறது: ${labelTa}`);
    }
  } else {
    genderStatus = 'fail';
    anyBaseFail = true;
    const allowedEn = rules.genders.map((g) => GENDER_LABELS[g]?.en || g).join(' / ');
    const allowedTa = rules.genders.map((g) => GENDER_LABELS[g]?.ta || g).join(' / ');
    gaps.en.push(`For ${allowedEn}`);
    gaps.ta.push(`${allowedTa} மட்டும்`);
  }

  // 3. Occupation / Status check (strict pass / fail / missing)
  let occStatus = 'missing';
  const matchedOccupations = occupations.filter((occ) => rules.occupations.includes(occ));
  if (occupations.length === 0) {
    anyBaseMissing = true;
    missingReasons.en.push('Select your occupation or current status');
    missingReasons.ta.push('உங்கள் தொழில் அல்லது தற்போதைய நிலையைத் தேர்வு செய்யவும்');
  } else if (rules.occupations.length === 8 || matchedOccupations.length > 0) {
    occStatus = 'pass';
    if (rules.occupations.length === 8) {
      reasons.en.push('Open to all occupations');
      reasons.ta.push('அனைத்துத் தொழில்களுக்கும் பொருந்தும்');
    } else {
      const firstOcc = matchedOccupations[0];
      reasons.en.push(`Matches your ${OCCUPATION_LABELS[firstOcc]?.en || firstOcc} status`);
      reasons.ta.push(`உங்கள் ${OCCUPATION_LABELS[firstOcc]?.ta || firstOcc} நிலையுடன் பொருந்துகிறது`);
    }
  } else {
    occStatus = 'fail';
    anyBaseFail = true;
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

  // 4. Income check (strict pass / fail / missing — NEVER defaults empty/unknown to above_5l)
  let incomeStatus = 'missing';
  const incomeKnown = Boolean(income) && Object.prototype.hasOwnProperty.call(INCOME_ORDER, income);
  if (!incomeKnown) {
    anyBaseMissing = true;
    missingReasons.en.push('Select your annual family income bracket');
    missingReasons.ta.push('உங்கள் குடும்ப ஆண்டு வருமான வரம்பைத் தேர்வு செய்யவும்');
  } else {
    const userIncomeRank = INCOME_ORDER[income];
    const maxIncomeRank = INCOME_ORDER[rules.max_income_bracket] ?? 4;
    if (userIncomeRank <= maxIncomeRank) {
      incomeStatus = 'pass';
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
      incomeStatus = 'fail';
      anyBaseFail = true;
      const cap = INCOME_CAP_LABELS[rules.max_income_bracket];
      gaps.en.push(cap.en);
      gaps.ta.push(cap.ta);
    }
  }

  // 5. Evaluate conditional follow-up checks consistently.
  // A failed mandatory follow-up ALWAYS overrides passed conditions.
  let followUpFailed = false;
  const followUpIds = Array.isArray(rules.follow_up_ids) ? rules.follow_up_ids : [];

  for (const qId of followUpIds) {
    const def = FOLLOW_UP_QUESTIONS[qId];
    if (!def) continue;
    const result = def.evaluate(followUps?.[qId]);
    if (result.status === 'pass') {
      reasons.en.push(result.en);
      reasons.ta.push(result.ta);
    } else if (result.status === 'fail') {
      followUpFailed = true;
      gaps.en.push(result.en);
      gaps.ta.push(result.ta);
    } else if (!anyBaseFail) {
      // Only request missing follow-up answers when base mandatory rules haven't already failed
      pendingFollowUps.push(qId);
      missingReasons.en.push(result.en);
      missingReasons.ta.push(result.ta);
    }
  }

  // Determine 3-state preliminary eligibility status
  let eligibilityState = 'appears_ineligible';
  if (anyBaseFail || followUpFailed) {
    eligibilityState = 'appears_ineligible';
  } else if (
    anyBaseMissing ||
    pendingFollowUps.length > 0 ||
    scheme.verification_status === 'conflicting_sources'
  ) {
    eligibilityState = 'more_info_required';
  } else {
    eligibilityState = 'likely_eligible';
  }

  const summaryExplanation = buildSummaryExplanation({
    eligibilityState,
    scheme,
    matchedCount: reasons.en.length,
    failed: gaps,
    missing: missingReasons,
  });

  return {
    scheme,
    eligible: eligibilityState === 'likely_eligible',
    eligibilityState,
    reasons,
    gaps,
    missingReasons,
    pendingFollowUps,
    summaryExplanation,
    conditions: {
      matched: reasons,
      failed: gaps,
      missing: missingReasons,
    },
    matchScore: [ageStatus, genderStatus, occStatus, incomeStatus].filter((s) => s === 'pass').length,
  };
}

export function matchSchemes(schemes, profile, followUps = {}) {
  const evaluated = schemes.map((scheme) => evaluateScheme(scheme, profile, followUps));
  const likelyEligible = evaluated.filter((i) => i.eligibilityState === 'likely_eligible');
  const moreInfo = evaluated.filter((i) => i.eligibilityState === 'more_info_required');
  const ineligible = evaluated
    .filter((i) => i.eligibilityState === 'appears_ineligible')
    .sort((a, b) => b.matchScore - a.matchScore);

  // Deduplicated follow-up question IDs for schemes that are still eligible/pending
  const activeFollowUpIds = Array.from(
    new Set(
      evaluated
        .filter((i) => i.eligibilityState !== 'appears_ineligible')
        .flatMap((i) => i.scheme.eligibility_rules.follow_up_ids || []),
    ),
  );

  // Specifically track unanswered vs answered follow-up IDs for clarity
  const pendingFollowUpIds = Array.from(
    new Set(moreInfo.flatMap((i) => i.pendingFollowUps || [])),
  ).filter((qId) => !hasFollowUpAnswer(followUps?.[qId]));
  const relevantFollowUpIds = Array.from(
    new Set([
      ...activeFollowUpIds,
      ...Object.keys(followUps || {}).filter((qId) =>
        Object.prototype.hasOwnProperty.call(FOLLOW_UP_QUESTIONS, qId),
      ),
    ]),
  );
  const answeredFollowUpIds = relevantFollowUpIds.filter(
    (qId) => hasFollowUpAnswer(followUps?.[qId]),
  );

  return {
    likelyEligible,
    moreInfo,
    ineligible,
    matched: likelyEligible,
    others: ineligible,
    activeFollowUpIds,
    pendingFollowUpIds,
    answeredFollowUpIds,
  };
}
