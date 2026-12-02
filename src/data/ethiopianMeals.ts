import type {
  BloodSugarReading,
  BloodSugarTiming,
  DayKey,
  DayPlan,
  FastingSeasonKey,
  InsulinLog,
  InsulinScheduleItem,
  InsulinTimingKey,
  IntegratedGuidance,
  LocalFoodGuideItem,
  MealPlanItem,
  PatientProfile,
} from '../types';

export const PATIENT_PROFILE: PatientProfile = {
  nameAm: 'ፍሬዘውድ ማሙዬ',
  nameEn: 'Firezewd Mamuye',
  age: 32,
  genderAm: 'ሴት',
  targetFastingMin: 80,
  targetFastingMax: 130,
  targetPostMealMax: 180,
};

export const FASTING_SEASONS: Array<{
  key: FastingSeasonKey;
  nameAm: string;
  descriptionAm: string;
}> = [
  {
    key: 'hudade',
    nameAm: 'ዐቢይ ጾም (ሁዳዴ)',
    descriptionAm: 'ሁሉም 7 ቀናት 100% የጾም ምግብ',
  },
  {
    key: 'filseta',
    nameAm: 'ጾመ ፍልሰታ',
    descriptionAm: 'የ16 ቀናት የጾም ወቅት መርሃ ግብር',
  },
  {
    key: 'nebiyat',
    nameAm: 'ጾመ ነቢያት (ገና)',
    descriptionAm: 'የገና ጾም ሙሉ ሳምንት የጾም ምግብ',
  },
  {
    key: 'hawaryat',
    nameAm: 'ጾመ ሐዋርያት',
    descriptionAm: 'የሐዋርያት ጾም ሳምንታዊ የጾም ምግብ',
  },
  {
    key: 'nenewe',
    nameAm: 'ጾመ ነነዌ',
    descriptionAm: 'የነነዌ ጾም 100% የጾም ምግብ',
  },
];

export const TIMING_LABELS: Record<BloodSugarTiming, string> = {
  fasting: 'በባዶ ሆድ (ከቁርስ በፊት)',
  before_meal: 'ከምግብ በፊት',
  after_meal_2h: 'ከምግብ 2 ሰዓት በኋላ',
  bedtime: 'ከመተኛት በፊት',
};

export const TIMING_SHORT_LABELS: Record<BloodSugarTiming, string> = {
  fasting: 'በባዶ ሆድ',
  before_meal: 'ከምግብ በፊት',
  after_meal_2h: 'ከምግብ በኋላ',
  bedtime: 'ከመተኛት በፊት',
};

export const WEEKLY_MEAL_PLANS: DayPlan[] = [
  {
    dayKey: 'monday',
    dayAm: 'ሰኞ',
    shortAm: 'ሰኞ',
    isAlwaysFastingInRegularWeek: false,
    regularMeals: [
      {
        id: 'mon-reg-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'የተቀቀለ እንቁላል እና 1 ትንሽ የጥቁር ጤፍ ቂጣ / እንጀራ',
        ingredientsAm: ['2 የተቀቀለ እንቁላል', '1 ትንሽ ጥቁር ጤፍ እንጀራ', 'ቲማቲም እና ቃሪያ'],
        portionAm: '1 ትንሽ እንጀራ + 2 እንቁላል',
        glycemicTipAm: 'እንቁላል እና ጥቁር ጤፍ ጠዋት ስኳር በድንገት እንዳይጨምር ይረዳሉ።',
        costNoteAm: 'በአካባቢ ሱቅ በቀላሉ የሚገኝ',
        isFasting: false,
      },
      {
        id: 'mon-reg-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በምስር ወጥ እና ጎመን',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ምስር ወጥ (በትንሽ ዘይት)', 'የተጠበሰ ጎመን', 'ትኩስ ሰላጣ'],
        portionAm: 'ግማሽ እስከ 1 መካከለኛ እንጀራ + ግማሽ ሳህን ጎመን',
        glycemicTipAm: 'መጀመሪያ ጎመኑን መብላት የደም ስኳር ከምግብ በኋላ እንዳይንር ያግዛል።',
        costNoteAm: 'በዝቅተኛ ወጪ የሚዘጋጅ',
        isFasting: false,
      },
      {
        id: 'mon-reg-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'ያልጣፈጠ እርጎ እና የተጠበሰ ገብስ ቆሎ',
        ingredientsAm: ['1 ትንሽ ኩባያ ያልጣፈጠ እርጎ', '2 የሾርባ ማንኪያ የገብስ ቆሎ'],
        portionAm: '1 ትንሽ ኩባያ እርጎ + እፍኝ ቆሎ',
        glycemicTipAm: 'ገብስ በፋይበር የበለጸገ ስለሆነ ረሃብን ያረጋጋል።',
        costNoteAm: 'ርካሽ እና ፈጣን መክሰስ',
        isFasting: false,
      },
      {
        id: 'mon-reg-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የተጠበሰ ጎመን ከቀጭን የዶሮ ወይም የከብት ስጋ ጥብስ እና አልጫ ክክ',
        ingredientsAm: ['ብዙ ጎመን', 'ትንሽ ቀጭን ስጋ ጥብስ', 'ግማሽ እንጀራ ወይም ካለ እንጀራ'],
        portionAm: 'ግማሽ ሳህን አትክልት + ትንሽ ቁራጭ እንጀራ',
        glycemicTipAm: 'ማታ ላይ እንጀራ መቀነስ ለጠዋቱ (በባዶ ሆድ) የደም ስኳር መረጋጋት ቁልፍ ነው።',
        costNoteAm: 'ስጋ ካልተገኘ በሽሮ ወይም በእንቁላል መተካት ይቻላል',
        isFasting: false,
      },
    ],
    fastingMeals: [
      {
        id: 'mon-fst-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'የገብስ ገንፎ (በተልባ ወይም በትንሽ ዘይት) እና ቡና ባዶ',
        ingredientsAm: ['የገብስ ዱቄት', '1 የሻይ ማንኪያ የተፈጨ ተልባ', 'ትንሽ በርበሬ እና ዘይት'],
        portionAm: '1 ትንሽ ጎድጓዳ ሳህን (1 ኩባያ ያህል)',
        glycemicTipAm: 'ገብስ እና ተልባ ስኳርን ቀስ በቀስ ስለሚለቁ ለጾም ቁርስ ተመራጭ ናቸው።',
        costNoteAm: '100% ጾም · ተመጣጣኝ ዋጋ',
        isFasting: true,
      },
      {
        id: 'mon-fst-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በሽሮ ወጥ፣ ጎመን እና የቲማቲም ሰላጣ',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ተመጣጣኝ ሽሮ ወጥ', 'የተቀቀለ/የተጠበሰ ጎመን', 'ቲማቲም እና ሽንኩርት'],
        portionAm: '1 ትንሽ እንጀራ + ብዙ ጎመን እና ሰላጣ',
        glycemicTipAm: 'ሽሮ ከሽምብራ/ባቄላ ስለሚዘጋጅ ጥሩ የጾም ፕሮቲን ይሰጣል።',
        costNoteAm: '100% ጾም · በሁሉም ቤት የሚገኝ',
        isFasting: true,
      },
      {
        id: 'mon-fst-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'የተቀቀለ ሽምብራ (ንፍሮ) እና አረንጓዴ ሻይ ያለ ስኳር',
        ingredientsAm: ['የተቀቀለ ሽምብራ', 'ትንሽ ጨው እና ሎሚ'],
        portionAm: 'ግማሽ ኩባያ (1 እፍኝ)',
        glycemicTipAm: 'ሽምብራ ስኳርን ሳይጨምር ሙሌትን ይሰጣል።',
        costNoteAm: '100% ጾም · በጣም ርካሽ',
        isFasting: true,
      },
      {
        id: 'mon-fst-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'ቀላል የአጃ እና የአትክልት ሾርባ ከግማሽ እንጀራ ምስር ጋር',
        ingredientsAm: ['አጃ', 'ካሮት እና ቃሪያ', 'ምስር ወጥ', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: '1 ጎድጓዳ ሳህን ሾርባ + ግማሽ እንጀራ',
        glycemicTipAm: 'ማታ ላይ ቀላል ሾርባ መጠቀም የሌሊት የደም ስኳርን የተረጋጋ ያደርጋል።',
        costNoteAm: '100% ጾም · ቀላል ዝግጅት',
        isFasting: true,
      },
    ],
  },
  {
    dayKey: 'tuesday',
    dayAm: 'ማክሰኞ',
    shortAm: 'ማክሰኞ',
    isAlwaysFastingInRegularWeek: false,
    regularMeals: [
      {
        id: 'tue-reg-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'አጃ እና ተልባ ሙቅ (ያለ ስኳር) ከ1 የተቀቀለ እንቁላል ጋር',
        ingredientsAm: ['ግማሽ ኩባያ አጃ', '1 የሻይ ማንኪያ ተልባ', '1 የተቀቀለ እንቁላል'],
        portionAm: '1 ትንሽ ሳህን አጃ + 1 እንቁላል',
        glycemicTipAm: 'አጃ ከእንቁላል ጋር ሲበላ የጠዋት የስኳር መጠን አይዘልም።',
        costNoteAm: 'ቀላል እና ተመጣጣኝ',
        isFasting: false,
      },
      {
        id: 'tue-reg-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በቅንጬ ወይም አልጫ ስጋ፣ ቀይ ስር እና ጎመን',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ቀጭን አልጫ ስጋ ወይም ምስር', 'የተቀቀለ ቀይ ስር', 'ጎመን'],
        portionAm: '1 ትንሽ እንጀራ + ግማሽ ሳህን ጎመን',
        glycemicTipAm: 'ቀይ ስር በትንሽ መጠን እና ብዙ ጎመን መቀላቀል ሚዛናዊ ነው።',
        costNoteAm: 'በአካባቢ ገበያ በቀላሉ የሚገኝ',
        isFasting: false,
      },
      {
        id: 'tue-reg-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'ግማሽ አቡካዶ በሎሚ ወይም 1 ትንሽ ብርቱካን',
        ingredientsAm: ['ግማሽ አቡካዶ', 'ጥቂት ጠብታ ሎሚ'],
        portionAm: 'ግማሽ መካከለኛ አቡካዶ',
        glycemicTipAm: 'አቡካዶ ጤናማ ቅባት ስላለው ስኳር አይጨምርም።',
        costNoteAm: 'በወቅቱ በዝቅተኛ ዋጋ የሚገኝ',
        isFasting: false,
      },
      {
        id: 'tue-reg-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የተጠበሰ እንቁላል በቲማቲም እና ሽንኩርት ከግማሽ እንጀራ ጋር',
        ingredientsAm: ['2 እንቁላል', 'ቲማቲም፣ ሽንኩርት፣ ቃሪያ', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: 'ግማሽ እንጀራ + የእንቁላል ጥብስ',
        glycemicTipAm: 'ካርቦሃይድሬትን (እንጀራን) ማታ መቀነስ ለስኳር ቁጥጥር ጠቃሚ ነው።',
        costNoteAm: 'ፈጣን እና ርካሽ እራት',
        isFasting: false,
      },
    ],
    fastingMeals: [
      {
        id: 'tue-fst-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'ፉል (ባቄላ) በቲማቲም፣ ሽንኩርት እና 1 ትንሽ ጥቁር ጤፍ ቂጣ',
        ingredientsAm: ['የተቀቀለ ባቄላ (ፉል)', 'ቲማቲም እና ቃሪያ', 'ትንሽ ዘይት', 'ግማሽ የጤፍ ቂጣ'],
        portionAm: 'ግማሽ ሳህን ፉል + ግማሽ ቂጣ (ነጭ ዳቦ ያስወግዱ)',
        glycemicTipAm: 'ከነጭ ዳቦ ይልቅ ባቄላውን በብዛት ከትንሽ የጤፍ ቂጣ ጋር መብላት ስኳርን ይቆጣጠራል።',
        costNoteAm: '100% ጾም · ከፍተኛ ፕሮቲን',
        isFasting: true,
      },
      {
        id: 'tue-fst-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በክክ አልጫ፣ ጥቅል ጎመን እና ካሮት (አትክልት ወጥ)',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ክክ አልጫ', 'ጥቅል ጎመን (ድንች ሳይበዛ)', 'ትኩስ ሰላጣ'],
        portionAm: '1 ትንሽ እንጀራ + ግማሽ ሳህን አትክልት',
        glycemicTipAm: 'በአትክልት ወጡ ውስጥ ድንችን መቀነስ የግላይሴሚክ ጭነትን ዝቅ ያደርጋል።',
        costNoteAm: '100% ጾም · ተመጣጣኝ ዋጋ',
        isFasting: true,
      },
      {
        id: 'tue-fst-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'የተጠበሰ ገብስ እና ሽምብራ ቆሎ (ያለ ስኳር)',
        ingredientsAm: ['የገብስ ቆሎ', 'የሽምብራ ቆሎ'],
        portionAm: '1 ትንሽ እፍኝ',
        glycemicTipAm: 'ረጅም ሰዓት ሙሌት የሚሰጥ ባህላዊ የጾም መክሰስ።',
        costNoteAm: '100% ጾም · በጣም ርካሽ',
        isFasting: true,
      },
      {
        id: 'tue-fst-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የተጠበሰ ጎመን በነጭ ሽንኩርት ከምስር ወጥ እና ግማሽ እንጀራ ጋር',
        ingredientsAm: ['ብዙ ጎመን', 'ምስር ወጥ', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: 'ብዙ ጎመን + ግማሽ እንጀራ',
        glycemicTipAm: 'በምሽት ጎመን እና ምስር ቀላል የምግብ መፈጨትን ያግዛሉ።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
    ],
  },
  {
    dayKey: 'wednesday',
    dayAm: 'ረቡዕ',
    shortAm: 'ረቡዕ',
    isAlwaysFastingInRegularWeek: true,
    regularMeals: [],
    fastingMeals: [
      {
        id: 'wed-fst-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'የአጃ ሙቅ በቀረፋ እና በተልባ (ያለ ስኳር) ከትንሽ ንፍሮ ጋር',
        ingredientsAm: ['አጃ', '1 የሻይ ማንኪያ የተፈጨ ተልባ', 'ቁንጥር ቀረፋ', 'የተቀቀለ ቦለቄ ወይም ባቄላ'],
        portionAm: '1 ትንሽ ሳህን አጃ + 2 የሾርባ ማንኪያ ንፍሮ',
        glycemicTipAm: 'ቀረፋ እና ተልባ የኢንሱሊን ስሜታዊነትን ለማሻሻል ይረዳሉ።',
        costNoteAm: '100% የረቡዕ ጾም ምግብ',
        isFasting: true,
      },
      {
        id: 'wed-fst-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በሽሮ ወጥ፣ የበሰለ ጎመን እና ቲማቲም ፍትፍት',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ሽሮ ወጥ (በዘይት)', 'ጎመን', 'ቲማቲም እና ሽንኩርት'],
        portionAm: '1 ትንሽ እንጀራ + ግማሽ ሳህን ጎመንና ሰላጣ',
        glycemicTipAm: 'ሽሮ ቀስ ብሎ የሚፈጭ ፕሮቲን ስላለው ለረቡዕ ጾም ምሳ ተስማሚ ነው።',
        costNoteAm: '100% የረቡዕ ጾም · ተመጣጣኝ ዋጋ',
        isFasting: true,
      },
      {
        id: 'wed-fst-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'ግማሽ አቡካዶ ወይም የተጠበሰ ለውዝ / ሱፍ',
        ingredientsAm: ['ግማሽ አቡካዶ ወይም 15 የለውዝ ፍሬዎች'],
        portionAm: '1 ትንሽ መጠን',
        glycemicTipAm: 'ካርቦሃይድሬት አነስተኛ ስለሆነ በምሳ እና በእራት መካከል ስኳር አያንርም።',
        costNoteAm: '100% የረቡዕ ጾም',
        isFasting: true,
      },
      {
        id: 'wed-fst-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የምስር ሾርባ በአትክልት (ካሮት እና ቆስጣ) ከግማሽ እንጀራ ጋር',
        ingredientsAm: ['ቀይ ምስር', 'ቆስጣ / ጎመን', 'ካሮት እና ነጭ ሽንኩርት', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: '1 ጎድጓዳ ሳህን ሾርባ + ግማሽ እንጀራ',
        glycemicTipAm: 'ማታ ላይ ብዙ እንጀራ ሳይበሉ ምስር እና አትክልት መመገብ ጠዋት ስኳርን ያረጋጋል።',
        costNoteAm: '100% የረቡዕ ጾም',
        isFasting: true,
      },
    ],
  },
  {
    dayKey: 'thursday',
    dayAm: 'ሐሙስ',
    shortAm: 'ሐሙስ',
    isAlwaysFastingInRegularWeek: false,
    regularMeals: [
      {
        id: 'thu-reg-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'ጭጭ / ፍርፍር በጥቁር ጤፍ እንጀራ እና 1 የተቀቀለ እንቁላል',
        ingredientsAm: ['ግማሽ ጥቁር ጤፍ እንጀራ', 'ቲማቲም ስልስ (በትንሽ ዘይት)', '1 እንቁላል'],
        portionAm: '1 ትንሽ ሳህን ፍርፍር + 1 እንቁላል',
        glycemicTipAm: 'እንቁላሉን አብሮ መብላት የፍርፍሩን የስኳር መጠን መውጣት ይቀንሳል።',
        costNoteAm: 'ርካሽ እና የተለመደ ቁርስ',
        isFasting: false,
      },
      {
        id: 'thu-reg-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በዓሳ ወጥ / ዓሳ ጥብስ፣ ሰላጣ እና ጎመን',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'የሐይቅ ዓሳ (ቲላፒያ ወይም ሌላ ተመጣጣኝ ዓሳ)', 'ሰላጣ እና ጎመን'],
        portionAm: '1 ትንሽ እንጀራ + 1 መካከለኛ ዓሳ + ሰላጣ',
        glycemicTipAm: 'ዓሳ ለልብ እና ለስኳር ህመምተኞች እጅግ በጣም ጠቃሚ ፕሮቲን ነው።',
        costNoteAm: 'ዓሳ ካልተገኘ በባቄላ ሽሮ ወይም ምስር ይተካ',
        isFasting: false,
      },
      {
        id: 'thu-reg-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: '1 ትንሽ ፓፓያ ወይም ብርቱካን ከጥቂት ለውዝ ጋር',
        ingredientsAm: ['1 ቁራጭ ፓፓያ (ከፍተኛ ስኳር ያለበት ጭማቂ አይሁን)', '10 የተጠበሰ ለውዝ'],
        portionAm: '1 ትንሽ ሳህን ፍራፍሬ + 10 ለውዝ',
        glycemicTipAm: 'ፍራፍሬን በሙሉ መልኩ (ያለ ጭማቂ) ከለውዝ ጋር መብላት ይመረጣል።',
        costNoteAm: 'በአካባቢ ፍራፍሬ መሸጫ የሚገኝ',
        isFasting: false,
      },
      {
        id: 'thu-reg-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'ያልጣፈጠ እርጎ ከተልባ ጋር ወይም ጎመን በእንቁላል እና ግማሽ እንጀራ',
        ingredientsAm: ['ጎመን', '1 የተጠበሰ እንቁላል', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: 'ግማሽ እንጀራ + ጎመን በእንቁላል',
        glycemicTipAm: 'ቀላል የምሽት ምግብ ለጥሩ እንቅልፍ እና ለጠዋት ጤናማ ንባብ ይረዳል።',
        costNoteAm: 'በዝቅተኛ ወጪ የሚዘጋጅ',
        isFasting: false,
      },
    ],
    fastingMeals: [
      {
        id: 'thu-fst-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'ጨጨብሳ ወይም ቂጣ በጥቁር ጤፍ/ገብስ (ያለ ማርና ስኳር) በተልባ ድልህ',
        ingredientsAm: ['ጥቁር ጤፍ እና ገብስ ቂጣ', 'የተልባ ድልህ', 'አረንጓዴ ሻይ'],
        portionAm: '1 ትንሽ ቁራጭ ቂጣ',
        glycemicTipAm: 'ማር እና ስኳር ሳይጨምሩ በተልባ መብላት ስኳር እንዳይጨምር ይጠብቃል።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
      {
        id: 'thu-fst-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በባቄላ ሽሮ፣ ቀይ ስር እና አትክልት ሰላጣ',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ሽሮ ወጥ', 'ቀይ ስር (በትንሹ)', 'ቲማቲም እና ሰላጣ'],
        portionAm: '1 ትንሽ እንጀራ + ሰላጣ በብዛት',
        glycemicTipAm: 'ሰላጣን በሎሚ ማጣፈጥ ምግቡ በቀስታ እንዲፈጭ ያደርጋል።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
      {
        id: 'thu-fst-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'የተቀቀለ ቦለቄ ወይም አተር ንፍሮ',
        ingredientsAm: ['ቦለቄ ወይም አተር', 'ትንሽ ጨው'],
        portionAm: 'ግማሽ ኩባያ',
        glycemicTipAm: 'ጥራጥሬዎች በጾም ወቅት ጡንቻን እና ኃይልን ይጠብቃሉ።',
        costNoteAm: '100% ጾም · በጣም ርካሽ',
        isFasting: true,
      },
      {
        id: 'thu-fst-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የተጠበሰ ጥቅል ጎመን እና ካሮት ከክክ ወጥ እና ግማሽ እንጀራ ጋር',
        ingredientsAm: ['ጥቅል ጎመን', 'ካሮት', 'ክክ አልጫ', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: 'ግማሽ ሳህን አትክልት + ግማሽ እንጀራ',
        glycemicTipAm: 'በማታ ምግብ ላይ የአትክልቱ መጠን ከእንጀራው መብለጥ አለበት።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
    ],
  },
  {
    dayKey: 'friday',
    dayAm: 'ዓርብ',
    shortAm: 'ዓርብ',
    isAlwaysFastingInRegularWeek: true,
    regularMeals: [],
    fastingMeals: [
      {
        id: 'fri-fst-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:00 ጠዋት',
        titleAm: 'የተቀቀለ ባቄላ (ፉል) በሽንኩርት፣ ቲማቲም እና ግማሽ የገብስ ቂጣ',
        ingredientsAm: ['ባቄላ (ፉል)', 'ቲማቲም፣ ሽንኩርት፣ ቃሪያ', 'ግማሽ የገብስ ወይም የጤፍ ቂጣ'],
        portionAm: 'ግማሽ ሳህን ፉል + ግማሽ ቂጣ',
        glycemicTipAm: 'ባቄላ በውሃ የሚሟማ ፋይበር ስላለው የዓርብ ጾም ጠዋትን ያረጋጋል።',
        costNoteAm: '100% የዓርብ ጾም ምግብ',
        isFasting: true,
      },
      {
        id: 'fri-fst-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በምስር ወጥ፣ አዘብ/ጎመን እና የተልባ ድልህ',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ምስር ወጥ', 'ጎመን', '1 የሾርባ ማንኪያ የተልባ ድልህ'],
        portionAm: '1 ትንሽ እንጀራ + ብዙ ጎመን',
        glycemicTipAm: 'ተልባ ከምስርና ከጥቁር ጤፍ ጋር የደም ስኳርን በጥሩ ሁኔታ ይቆጣጠራል።',
        costNoteAm: '100% የዓርብ ጾም · ተመጣጣኝ ዋጋ',
        isFasting: true,
      },
      {
        id: 'fri-fst-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: '1 ትንሽ ብርቱካን ወይም ዘይቱን (ጉዋቫ) ከገብስ ቆሎ ጋር',
        ingredientsAm: ['1 መካከለኛ ብርቱካን ወይም ዘይቱን', '2 የሾርባ ማንኪያ የገብስ ቆሎ'],
        portionAm: '1 ፍራፍሬ + ትንሽ ቆሎ',
        glycemicTipAm: 'ዘይቱን (ጉዋቫ) እና ብርቱካን በፋይበር የበለጸጉ ዝቅተኛ ስኳር ፍራፍሬዎች ናቸው።',
        costNoteAm: '100% የዓርብ ጾም',
        isFasting: true,
      },
      {
        id: 'fri-fst-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'ቀጭን ሽሮ ወጥ በቆስጣ እና በቲማቲም ሰላጣ ከግማሽ እንጀራ ጋር',
        ingredientsAm: ['ቀጭን ሽሮ ወጥ', 'የተጠበሰ ቆስጣ/ጎመን', 'ቲማቲም ሰላጣ', 'ግማሽ እንጀራ'],
        portionAm: 'ግማሽ እንጀራ + ብዙ ሰላጣና ቆስጣ',
        glycemicTipAm: 'በዓርብ ምሽት ቅባት የበዛበት ምግብ ሳይሆን ቀጭን ሽሮ እና ሰላጣ ይምረጡ።',
        costNoteAm: '100% የዓርብ ጾም',
        isFasting: true,
      },
    ],
  },
  {
    dayKey: 'saturday',
    dayAm: 'ቅዳሜ',
    shortAm: 'ቅዳሜ',
    isAlwaysFastingInRegularWeek: false,
    regularMeals: [
      {
        id: 'sat-reg-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:30 ጠዋት',
        titleAm: 'የእንቁላል እና የቆስጣ/ስፒናች ጥብስ ከግማሽ የጥቁር ጤፍ ቂጣ ጋር',
        ingredientsAm: ['2 እንቁላል', 'ቆስጣ ወይም ጎመን', 'ግማሽ የጤፍ ቂጣ'],
        portionAm: '2 እንቁላል + ግማሽ ቂጣ',
        glycemicTipAm: 'አትክልት ከእንቁላል ጋር መጥበስ ጥሩ ቪታሚን እና ፕሮቲን ይሰጣል።',
        costNoteAm: 'በቀላሉ የሚገኝ',
        isFasting: false,
      },
      {
        id: 'sat-reg-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በዶሮ ወይም በከብት ስጋ አልጫ፣ ጎመን እና አይብ',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ቀጭን አልጫ ስጋ ወይም ዶሮ (ቆዳው የወጣ)', '2 የሾርባ ማንኪያ አይብ', 'ጎመን'],
        portionAm: '1 ትንሽ እንጀራ + ትንሽ ስጋ + ብዙ ጎመን',
        glycemicTipAm: 'ቅቤ ሳያበዙ አይብ እና ጎመን አብሮ መብላት የስኳር መጠን እንዳይነሳ ይረዳል።',
        costNoteAm: 'የቅዳሜ የቤተሰብ ምግብ በተመጣጠነ መጠን',
        isFasting: false,
      },
      {
        id: 'sat-reg-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'ባዶ ቡና (ያለ ስኳር) ከተጠበሰ ሽምብራ እና ገብስ ቆሎ ጋር',
        ingredientsAm: ['ቡና (ያለ ስኳር)', 'ገብስ እና ሽምብራ ቆሎ'],
        portionAm: '1 ትንሽ እፍኝ ቆሎ',
        glycemicTipAm: 'በቡና ጊዜ ስኳር ወይም ጣፋጭ ብስኩት ከመጠቀም ቆሎ ይምረጡ።',
        costNoteAm: 'ባህላዊ እና ርካሽ',
        isFasting: false,
      },
      {
        id: 'sat-reg-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የአትክልት እና የምስር ሾርባ ከግማሽ እንጀራ ጋር',
        ingredientsAm: ['ምስር', 'ካሮት፣ ጎመን፣ ሽንኩርት', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: '1 ሳህን ሾርባ + ግማሽ እንጀራ',
        glycemicTipAm: 'ከምሳው ስጋ በኋላ እራት ላይ ቀለል ያለ የአትክልት ምግብ ጥሩ ሚዛን ይፈጥራል።',
        costNoteAm: 'ቀላል እና ተመጣጣኝ',
        isFasting: false,
      },
    ],
    fastingMeals: [
      {
        id: 'sat-fst-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '2:30 ጠዋት',
        titleAm: 'የአጃ እና የገብስ ገንፎ በበርበሬ እና በትንሽ ዘይት (ያለ ቅቤ)',
        ingredientsAm: ['ገብስ እና አጃ', 'ትንሽ ዘይት እና በርበሬ', '1 የሻይ ማንኪያ ተልባ'],
        portionAm: '1 ትንሽ ጎድጓዳ ሳህን',
        glycemicTipAm: 'ያለ ቅቤ በትንሽ ጤናማ ዘይት እና ተልባ ሲዘጋጅ ለልብና ለስኳር ተስማሚ ነው።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
      {
        id: 'sat-fst-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '6:30 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በበያይነቱ (ምስር፣ ሽሮ፣ ክክ፣ ጎመን እና ሰላጣ)',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ምስር', 'ሽሮ', 'ጎመን (ትልቁ ክፍል)', 'ቲማቲም ሰላጣ'],
        portionAm: '1 ትንሽ እንጀራ + ግማሽ ሳህን ጎመንና ሰላጣ',
        glycemicTipAm: 'በበያይነቱ ጊዜ ድንች ወይም ፓስታ ከመጨመር ይልቅ ጎመን፣ ምስር እና ሽሮ ይምረጡ።',
        costNoteAm: '100% ጾም · የተሟላ ምግብ',
        isFasting: true,
      },
      {
        id: 'sat-fst-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:00 ከሰዓት',
        titleAm: 'የተቀቀለ ባቄላ / ቦለቄ ከአረንጓዴ ሻይ ጋር',
        ingredientsAm: ['የተቀቀለ ባቄላ', 'ሎሚ እና ቃሪያ'],
        portionAm: 'ግማሽ ኩባያ',
        glycemicTipAm: 'ከሰዓት በኋላ ስኳር ሳይጨምር ኃይል ይሰጣል።',
        costNoteAm: '100% ጾም · በጣም ርካሽ',
        isFasting: true,
      },
      {
        id: 'sat-fst-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የሱፍ ፍትፍት ወይም የቲማቲም ስልስ በግማሽ ጥቁር ጤፍ እንጀራ እና ጎመን',
        ingredientsAm: ['ግማሽ ጥቁር ጤፍ እንጀራ', 'ቲማቲም እና ሽንኩርት ስልስ', 'የተቀቀለ ጎመን'],
        portionAm: 'ግማሽ እንጀራ + ብዙ ጎመን',
        glycemicTipAm: 'ቀላል እና የማይከብድ የቅዳሜ ምሽት የጾም እራት።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
    ],
  },
  {
    dayKey: 'sunday',
    dayAm: 'እሑድ',
    shortAm: 'እሑድ',
    isAlwaysFastingInRegularWeek: false,
    regularMeals: [
      {
        id: 'sun-reg-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '3:00 ጠዋት',
        titleAm: 'የገብስ ገንፎ በትንሽ ቅቤ ወይም እርጎ (ከተመጠነ ጨው ጋር)',
        ingredientsAm: ['የገብስ ዱቄት', '2 የሾርባ ማንኪያ ያልጣፈጠ እርጎ', '1 የሻይ ማንኪያ ቅቤ (አማራጭ)'],
        portionAm: '1 ትንሽ ሳህን ገንፎ',
        glycemicTipAm: 'የገብስ ገንፎ ከስንዴ ገንፎ ይልቅ በደም ውስጥ ስኳርን በዝግታ ይለቃል።',
        costNoteAm: 'ባህላዊ የእሑድ ቁርስ',
        isFasting: false,
      },
      {
        id: 'sun-reg-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '7:00 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በቀጭን ስጋ ወጥ / ዶሮ፣ አይብ እና ብዙ ጎመን',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ቀጭን ስጋ/ዶሮ ወጥ (ዘይቱ ሳይበዛ)', 'ጎመን', 'ትንሽ አይብ'],
        portionAm: '1 ትንሽ እንጀራ + ብዙ ጎመን + 1 ቁራጭ ስጋ',
        glycemicTipAm: 'በቤተሰብ ማዕድ ጊዜ መጀመሪያ ጎመን እና አይቡን መብላት ስኳርን ይከላከላል።',
        costNoteAm: 'የእሑድ የቤተሰብ ምሳ',
        isFasting: false,
      },
      {
        id: 'sun-reg-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:30 ከሰዓት',
        titleAm: 'ያልጣፈጠ እርጎ ከትንሽ የተፈጨ ተልባ ወይም 1 ዘይቱን (ጉዋቫ) ጋር',
        ingredientsAm: ['1 ኩባያ ያልጣፈጠ እርጎ', '1 የሻይ ማንኪያ ተልባ'],
        portionAm: '1 ትንሽ ኩባያ',
        glycemicTipAm: 'ፕሮቲን እና ፋይበር አንድ ላይ ስለሆኑ ስኳር አያነሳም።',
        costNoteAm: 'ቀላል እና ተመጣጣኝ',
        isFasting: false,
      },
      {
        id: 'sun-reg-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'ቀላል የአጃ እና የአትክልት ሾርባ ከ1 የተቀቀለ እንቁላል ጋር',
        ingredientsAm: ['አጃ', 'ካሮት እና ቃሪያ', '1 የተቀቀለ እንቁላል'],
        portionAm: '1 ሳህን ሾርባ + 1 እንቁላል',
        glycemicTipAm: 'ከእሑድ ጠንከር ያለ ምሳ በኋላ ቀላል እራት ሰውነትን ያሳርፋል።',
        costNoteAm: 'በጣም ቀላል እና ርካሽ',
        isFasting: false,
      },
    ],
    fastingMeals: [
      {
        id: 'sun-fst-b',
        slot: 'breakfast',
        slotAm: 'ቁርስ',
        timeAm: '3:00 ጠዋት',
        titleAm: 'ጥቁር ጤፍ ፍርፍር በቲማቲም እና በሽንኩርት ከተቀቀለ ባቄላ ጋር',
        ingredientsAm: ['ግማሽ ጥቁር ጤፍ እንጀራ', 'ቲማቲም እና ሽንኩርት', '2 የሾርባ ማንኪያ የተቀቀለ ባቄላ'],
        portionAm: '1 ትንሽ ሳህን',
        glycemicTipAm: 'ባቄላውን ከፍርፍሩ ጋር መቀላቀል ፕሮቲን ስለሚጨምር ስኳርን ያረጋጋል።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
      {
        id: 'sun-fst-l',
        slot: 'lunch',
        slotAm: 'ምሳ',
        timeAm: '7:00 ቀን',
        titleAm: 'ጥቁር ጤፍ እንጀራ በተገላበጠ ሽሮ፣ ምስር፣ ጎመን እና አቡካዶ ሰላጣ',
        ingredientsAm: ['ጥቁር ጤፍ እንጀራ', 'ሽሮ', 'ምስር', 'ጎመን', 'አቡካዶ እና ቲማቲም'],
        portionAm: '1 ትንሽ እንጀራ + ግማሽ ሳህን ጎመንና ሰላጣ',
        glycemicTipAm: 'አቡካዶ እና ጎመን ጤናማ ቅባትና ፋይበር ስለሚጨምሩ ምሳውን ሚዛናዊ ያደርጋሉ።',
        costNoteAm: '100% ጾም · የተሟላ የእሑድ ምሳ',
        isFasting: true,
      },
      {
        id: 'sun-fst-s',
        slot: 'snack',
        slotAm: 'መክሰስ',
        timeAm: '10:30 ከሰዓት',
        titleAm: 'ባዶ ቡና እና የተጠበሰ ሽምብራ ቆሎ ከጥቂት ለውዝ ጋር',
        ingredientsAm: ['ቡና (ያለ ስኳር)', 'ሽምብራ ቆሎ', '8 የለውዝ ፍሬዎች'],
        portionAm: '1 ትንሽ እፍኝ',
        glycemicTipAm: 'የእሑድ ቡና ጊዜ ያለ ስኳር እና ያለ ጣፋጭ ኬክ መጠጣት ለስኳር ቁጥጥር ወሳኝ ነው።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
      {
        id: 'sun-fst-d',
        slot: 'dinner',
        slotAm: 'እራት',
        timeAm: '1:30 ምሽት',
        titleAm: 'የአጃ ሾርባ በአትክልት እና በተልባ ከግማሽ እንጀራ ጋር',
        ingredientsAm: ['አጃ', 'ቆስጣ እና ካሮት', 'ተልባ', 'ግማሽ ጥቁር ጤፍ እንጀራ'],
        portionAm: '1 ጎድጓዳ ሳህን ሾርባ + ግማሽ እንጀራ',
        glycemicTipAm: 'ለእሑድ ምሽት ቀላል እና ለሰኞ ጠዋት ጥሩ የደም ስኳር ንባብ ያዘጋጃል።',
        costNoteAm: '100% ጾም',
        isFasting: true,
      },
    ],
  },
];

export const LOCAL_FOOD_GUIDE: LocalFoodGuideItem[] = [
  {
    nameAm: 'ጥቁር (ቀይ) ጤፍ እንጀራ',
    categoryAm: 'እህል',
    giLevel: 'low',
    giLabelAm: 'ዝቅተኛ / ተመራጭ',
    guidanceAm: 'ከነጭ ጤፍ የበለጠ ፋይበር እና ብረት አለው። በአንድ ጊዜ 1 ትንሽ እንጀራ ይበቃል።',
    fastingFriendly: true,
  },
  {
    nameAm: 'ጎመን፣ ቆስጣ እና ጥቅል ጎመን',
    categoryAm: 'አትክልት',
    giLevel: 'low',
    giLabelAm: 'ዝቅተኛ / በብዛት የሚበላ',
    guidanceAm: 'ስኳርን አይጨምሩም። በእያንዳንዱ ምግብ ግማሽ ሳህን ያህል በቅድሚያ መብላት ይመከራል።',
    fastingFriendly: true,
  },
  {
    nameAm: 'ሽሮ፣ ምስር፣ ክክ፣ ባቄላ እና ሽምብራ',
    categoryAm: 'ጥራጥሬ (ፕሮቲን)',
    giLevel: 'low',
    giLabelAm: 'ዝቅተኛ / ተመራጭ',
    guidanceAm: 'በተለይ በጾም ቀናት (ረቡዕ/ዓርብ እና አጽዋማት) ዋና የፕሮቲን እና የሙሌት ምንጭ ናቸው።',
    fastingFriendly: true,
  },
  {
    nameAm: 'የገብስ ቆሎ እና የገብስ ገንፎ',
    categoryAm: 'እህል',
    giLevel: 'low',
    giLabelAm: 'ዝቅተኛ / ተመራጭ',
    guidanceAm: 'በውሃ የሚሟማ ፋይበር ስላለው የደም ስኳርን በፍጥነት አይጨምርም።',
    fastingFriendly: true,
  },
  {
    nameAm: 'ተልባ እና አቡካዶ',
    categoryAm: 'ጤናማ ቅባት',
    giLevel: 'low',
    giLabelAm: 'ዝቅተኛ / ጠቃሚ',
    guidanceAm: 'በትንሽ መጠን ስኳር ሳይጨምሩ የምግብን ፍጥነት ይቀንሳሉ፤ ለልብም ጠቃሚ ናቸው።',
    fastingFriendly: true,
  },
  {
    nameAm: 'እንቁላል፣ ዓሳ እና ያልጣፈጠ እርጎ',
    categoryAm: 'የፍስግ ፕሮቲን',
    giLevel: 'low',
    giLabelAm: 'ዝቅተኛ / የፍስግ ቀን',
    guidanceAm: 'በፍስግ ቀናት (ሰኞ፣ ማክሰኞ፣ ሐሙስ፣ ቅዳሜ፣ እሑድ) በተመጣጣኝ ዋጋ ጥሩ ፕሮቲን ይሰጣሉ።',
    fastingFriendly: false,
  },
  {
    nameAm: 'ድንች፣ ቀይ ስር እና ሙሉ ፍራፍሬ',
    categoryAm: 'መካከለኛ ካርቦሃይድሬት',
    giLevel: 'medium',
    giLabelAm: 'በተመጠነ መጠን',
    guidanceAm: 'ከፍራፍሬዎች ብርቱካን፣ ዘይቱን እና ፓፓያ በቁራጭ እንጂ በጁስ/ጭማቂ አይጠቀሙ።',
    fastingFriendly: true,
  },
  {
    nameAm: 'ነጭ ዳቦ፣ ጣፋጭ ሻይ፣ ለስላሳ መጠጥ እና ፍራፍሬ ጁስ',
    categoryAm: 'መቀነስ / መተው ያለባቸው',
    giLevel: 'limit',
    giLabelAm: 'ከፍተኛ / ያስወግዱ',
    guidanceAm: 'የደም ስኳርን በደቂቃዎች ውስጥ ወደ ላይ ስለሚያስፈነጥሩ በየዕለቱ መወገድ አለባቸው።',
    fastingFriendly: true,
  },
];

export function isFastingDayForMode(dayKey: DayKey, fastingSeasonMode: boolean): boolean {
  if (fastingSeasonMode) {
    return true;
  }
  return dayKey === 'wednesday' || dayKey === 'friday';
}

export function getMealsForDay(dayKey: DayKey, fastingSeasonMode: boolean): MealPlanItem[] {
  const plan = WEEKLY_MEAL_PLANS.find((d) => d.dayKey === dayKey) ?? WEEKLY_MEAL_PLANS[0];
  const useFasting = isFastingDayForMode(dayKey, fastingSeasonMode);
  return useFasting ? plan.fastingMeals : plan.regularMeals;
}

export function getTodayDayKey(): DayKey {
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon, ...
  const map: Record<number, DayKey> = {
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
    5: 'friday',
    6: 'saturday',
  };
  return map[jsDay] ?? 'monday';
}

export function classifyBloodSugar(
  valueMgDl: number,
  timing: BloodSugarTiming
): {
  statusKey: 'low' | 'normal' | 'elevated' | 'high';
  labelAm: string;
  guidanceAm: string;
} {
  if (valueMgDl < 70) {
    return {
      statusKey: 'low',
      labelAm: 'ዝቅተኛ (ጥንቃቄ)',
      guidanceAm: 'ከ70 mg/dL በታች ነው፤ ፈጣን ስኳር (ለምሳሌ ግማሽ ብርጭቆ ጭማቂ ወይም 1 ማንኪያ ማር) ይውሰዱና በ15 ደቂቃ ይለኩ።',
    };
  }

  if (timing === 'after_meal_2h') {
    if (valueMgDl <= 160) {
      return {
        statusKey: 'normal',
        labelAm: 'መደበኛ (ጥሩ)',
        guidanceAm: 'ከምግብ 2 ሰዓት በኋላ በጣም ጥሩ ቁጥጥር ላይ ነው።',
      };
    }
    if (valueMgDl <= 180) {
      return {
        statusKey: 'elevated',
        labelAm: 'ተቀባይነት ያለው ጫፍ',
        guidanceAm: 'በዒላማው ጫፍ ላይ ነው፤ ቀጣይ ምግብ ላይ አትክልት በማብዛት እንጀራ/ካርቦሃይድሬት ይቀንሱ።',
      };
    }
    return {
      statusKey: 'high',
      labelAm: 'ከፍተኛ',
      guidanceAm: 'ከ180 mg/dL በላይ ነው፤ ውሃ ይጠጡ፣ ቀለል ያለ የ15 ደቂቃ እርምጃ ያድርጉ እና ከተደጋገመ ሐኪም ያማክሩ።',
    };
  }

  // fasting, before_meal, bedtime
  if (valueMgDl <= 130) {
    return {
      statusKey: 'normal',
      labelAm: 'መደበኛ (ጥሩ)',
      guidanceAm: 'በዒላማ ክልል (80–130 mg/dL) ውስጥ ነው።',
    };
  }
  if (valueMgDl <= 160) {
    return {
      statusKey: 'elevated',
      labelAm: 'መጠነኛ ከፍታ',
      guidanceAm: 'ከ130 mg/dL ትንሽ ከፍ ብሏል፤ የምግብ መጠንን እና የምሽት እራትን ይከታተሉ።',
    };
  }
  return {
    statusKey: 'high',
    labelAm: 'ከፍተኛ',
    guidanceAm: 'ከፍተኛ ንባብ ነው፤ ውሃ መጠጣት እና ሐኪምዎን ማማከር ይመከራል።',
  };
}

export function createInitialReadings(): BloodSugarReading[] {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  return [
    {
      id: 'init-1',
      valueMgDl: 118,
      timing: 'fasting',
      recordedAtIso: new Date(now - 3 * day + 2 * hour).toISOString(),
      note: 'የጠዋት ንባብ · የገብስ ገንፎ',
    },
    {
      id: 'init-2',
      valueMgDl: 152,
      timing: 'after_meal_2h',
      recordedAtIso: new Date(now - 3 * day + 8 * hour).toISOString(),
      note: 'ጥቁር ጤፍ እንጀራ በምስር እና ጎመን',
    },
    {
      id: 'init-3',
      valueMgDl: 114,
      timing: 'fasting',
      recordedAtIso: new Date(now - 2 * day + 2 * hour).toISOString(),
      note: 'በባዶ ሆድ',
    },
    {
      id: 'init-4',
      valueMgDl: 146,
      timing: 'after_meal_2h',
      recordedAtIso: new Date(now - 2 * day + 9 * hour).toISOString(),
      note: 'የጾም ምሳ · ሽሮ እና ብዙ ጎመን',
    },
    {
      id: 'init-5',
      valueMgDl: 124,
      timing: 'fasting',
      recordedAtIso: new Date(now - 1 * day + 2 * hour).toISOString(),
      note: 'ጠዋት ከቁርስ በፊት',
    },
    {
      id: 'init-6',
      valueMgDl: 164,
      timing: 'after_meal_2h',
      recordedAtIso: new Date(now - 1 * day + 8 * hour).toISOString(),
      note: 'ከምሳ በኋላ 2 ሰዓት',
    },
    {
      id: 'init-7',
      valueMgDl: 119,
      timing: 'fasting',
      recordedAtIso: new Date(now - 3 * hour).toISOString(),
      note: 'የዛሬ ጠዋት በባዶ ሆድ',
    },
  ];
}

export const BLOOD_SUGAR_PRESET_LOV: number[] = [85, 100, 115, 130, 145, 160, 180, 210, 250];

export const SUGAR_NOTE_LOV: string[] = [
  'ሽሮ እና ጎመን በልቼ',
  'ጥቁር ጤፍ እንጀራ እና ምስር',
  'የገብስ ገንፎ በልቼ',
  'ከጠዋት ኢንሱሊን በፊት',
  'ከምሽት ኢንሱሊን በፊት',
  'እርምጃ ከወሰድኩ በኋላ',
  'ባቄላ / ፉል በልቼ',
];

export const INSULIN_TYPE_LOV: string[] = [
  'Mixtard 70/30 (ድብልቅ ኢንሱሊን)',
  'NPH (ደመናማ / መካከለኛ ሰዓት)',
  'Regular (ግልጽ / ፈጣን ኢንሱሊን)',
  'Glargine / Lantus (ረጅም ሰዓት)',
];

export const INSULIN_DOSE_LOV: number[] = [4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 30];

export const INSULIN_TIMING_LOV: Record<InsulinTimingKey, string> = {
  before_breakfast: 'ከቁርስ 30 ደቂቃ በፊት (ጠዋት)',
  before_lunch: 'ከምሳ 30 ደቂቃ በፊት (ቀን)',
  before_dinner: 'ከእራት 30 ደቂቃ በፊት (ምሽት)',
  bedtime: 'ከመተኛት በፊት (ሌሊት)',
};

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialInsulinSchedules(): InsulinScheduleItem[] {
  return [
    {
      id: 'ins-morning',
      labelAm: 'የጠዋት ኢንሱሊን (ከቁርስ በፊት)',
      insulinTypeAm: 'Mixtard 70/30 (ድብልቅ ኢንሱሊን)',
      doseUnits: 14,
      time24: '07:30',
      timingKey: 'before_breakfast',
      enabled: true,
    },
    {
      id: 'ins-evening',
      labelAm: 'የምሽት ኢንሱሊን (ከእራት በፊት)',
      insulinTypeAm: 'Mixtard 70/30 (ድብልቅ ኢንሱሊን)',
      doseUnits: 10,
      time24: '18:30',
      timingKey: 'before_dinner',
      enabled: true,
    },
  ];
}

export function createInitialInsulinLogs(): InsulinLog[] {
  const now = new Date();
  const todayKey = getTodayDateKey();
  const morningIso = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    7,
    32
  ).toISOString();

  // Only pre-populate morning log if current time is past 07:35 so evening alarm stays pending
  if (now.getHours() > 7 || (now.getHours() === 7 && now.getMinutes() >= 35)) {
    return [
      {
        id: 'ilog-init-1',
        scheduleId: 'ins-morning',
        labelAm: 'የጠዋት ኢንሱሊን (ከቁርስ በፊት)',
        insulinTypeAm: 'Mixtard 70/30 (ድብልቅ ኢንሱሊን)',
        doseUnits: 14,
        takenAtIso: morningIso,
        dateKey: todayKey,
        status: 'taken',
        note: 'ከቁርስ 30 ደቂቃ በፊት ተወስዷል',
      },
    ];
  }
  return [];
}

export function buildIntegratedGuidance(params: {
  latestReading?: BloodSugarReading;
  todayMeals: MealPlanItem[];
  completedMeals: Record<string, boolean>;
  isFastingDay: boolean;
  dayAm: string;
  schedules: InsulinScheduleItem[];
  todayLogs: InsulinLog[];
}): IntegratedGuidance {
  const {
    latestReading,
    todayMeals,
    completedMeals,
    isFastingDay,
    dayAm,
    schedules,
    todayLogs,
  } = params;

  const takenCount = todayLogs.filter((l) => l.status === 'taken').length;
  const enabledSchedules = schedules.filter((s) => s.enabled);
  const completedMealCount = todayMeals.filter((m) => completedMeals[m.id]).length;
  const breakfastMeal = todayMeals.find((m) => m.slot === 'breakfast');
  const dinnerMeal = todayMeals.find((m) => m.slot === 'dinner');
  const lunchMeal = todayMeals.find((m) => m.slot === 'lunch');

  const morningTaken = todayLogs.some(
    (l) => l.status === 'taken' && l.scheduleId === 'ins-morning'
  );
  const breakfastDone = breakfastMeal ? Boolean(completedMeals[breakfastMeal.id]) : false;

  if (latestReading && latestReading.valueMgDl < 70) {
    return {
      level: 'alert',
      headlineAm: `አስቸኳይ የስኳር ማስጠንቀቂያ (${latestReading.valueMgDl} mg/dL — ዝቅተኛ)`,
      nutritionAdviceAm:
        'የደም ስኳርዎ ከ70 mg/dL በታች ስለወረደ አሁኑኑ ግማሽ ብርጭቆ የፍራፍሬ ጭማቂ ወይም 1 የሻይ ማንኪያ ማር/ስኳር ይውሰዱ፤ ከ15 ደቂቃ በኋላ ደግመው ይለኩ። ከተስተካከለ በኋላ ቀጣዩን ምግብ (እንጀራ ወይም ገንፎ) አይዘግዩ።',
      insulinAdviceAm:
        'ስኳርዎ ዝቅተኛ እያለ ቀጣዩን የኢንሱሊን መርፌ አይውሰዱ! መጀመሪያ ስኳሩ መስተካከሉን ያረጋግጡና በአፋጣኝ ሐኪምዎን ያማክሩ።',
      actionSummaryAm: '15 ደቂቃ ፈጣን ስኳር + ድጋሚ ልኬት',
    };
  }

  if (latestReading && latestReading.valueMgDl > 200) {
    return {
      level: 'caution',
      headlineAm: `ከፍተኛ የደም ስኳር (${latestReading.valueMgDl} mg/dL) — ከምግብ እና መርፌ ጋር የተቀናጀ ምክር`,
      nutritionAdviceAm: `ዛሬ ${dayAm} (${isFastingDay ? 'ጾም' : 'ፍስግ'}) ላይ በምግብ ሰዓት መጀመሪያ ብዙ ጎመንና ሰላጣ ይብሉ፤ የጥቁር ጤፍ እንጀራውን መጠን ወደ ግማሽ ይቀንሱ (${dinnerMeal?.titleAm ?? 'ቀላል እራት'})። ጣፋጭ መጠጥና ነጭ ዳቦ ያስወግዱ።`,
      insulinAdviceAm:
        enabledSchedules.length > 0 && takenCount === 0
          ? 'ዛሬ የተመዘገበ የኢንሱሊን መርፌ የለም፤ የታዘዘልዎትን የመርፌ ሰዓት መውሰድዎን ያረጋግጡ (መጠን ግን በራስዎ አይጨምሩ)።'
          : 'በታዘዘልዎት ሰዓት ኢንሱሊን መውሰድዎን ይቀጥሉ፤ ከ240 mg/dL በላይ ከቀጠለ ሐኪምዎን ያማክሩ።',
      actionSummaryAm: 'እንጀራ መቀነስ + ውሃ መጠጣት + መርፌ ማረጋገጥ',
    };
  }

  if (morningTaken && !breakfastDone && breakfastMeal) {
    return {
      level: 'caution',
      headlineAm: 'የጠዋት ኢንሱሊን ተወስዷል — ቁርስዎን በሰዓቱ ይመገቡ',
      nutritionAdviceAm: `የጠዋቱን መርፌ ስለወሰዱ ስኳርዎ እንዳይወርድ በ30 ደቂቃ ውስጥ የዛሬውን ቁርስ (${breakfastMeal.titleAm}) መብላትዎን ያረጋግጡ።`,
      insulinAdviceAm:
        'ኢንሱሊን ከተወሰደ በኋላ ምግብ ሳይበሉ መቆየት የደም ስኳርን በድንገት ዝቅ ሊያደርግ ይችላል።',
      actionSummaryAm: 'ቁርስ በሰዓቱ መብላት',
    };
  }

  const nextSchedule = enabledSchedules.find(
    (s) => !todayLogs.some((l) => l.scheduleId === s.id && l.status === 'taken')
  );

  return {
    level: 'good',
    headlineAm: latestReading
      ? `የደም ስኳርዎ (${latestReading.valueMgDl} mg/dL) ከዛሬው ምግብ እና ኢንሱሊን ጋር የተቀናጀ ዕይታ`
      : `የዛሬው (${dayAm}) የተቀናጀ የአመጋገብ እና የኢንሱሊን መመሪያ`,
    nutritionAdviceAm: isFastingDay
      ? `ዛሬ ${dayAm} 100% የጾም ቀን ነው። ከ${lunchMeal?.titleAm ?? 'ምስርና ጎመን'} ጋር ጥቁር ጤፍ እንጀራን በተመጠነ መጠን መመገብ ስኳርዎን የተረጋጋ ያደርገዋል። (${completedMealCount}/${todayMeals.length} ምግቦች ተጠናቀዋል)`
      : `ዛሬ ${dayAm} የፍስግ ቀን ነው። ፕሮቲን (እንቁላል/ዓሳ/ምስር) ከብዙ ጎመን ጋር በማጣመር የእንጀራውን መጠን ይቆጣጠሩ። (${completedMealCount}/${todayMeals.length} ምግቦች ተጠናቀዋል)`,
    insulinAdviceAm: nextSchedule
      ? `ቀጣይ መርፌ፡ ${nextSchedule.labelAm} በ ${nextSchedule.time24} (${nextSchedule.doseUnits} IU) — ከምግብ 30 ደቂቃ በፊት አላርሙ ያስታውስዎታል።`
      : `የዛሬው የታቀዱ የኢንሱሊን መርፌዎች (${takenCount}/${enabledSchedules.length}) በተሳካ ሁኔታ ተወስደዋል።`,
    actionSummaryAm: 'ምግብ፣ መርፌ እና ልኬት በሰዓቱ',
  };
}

