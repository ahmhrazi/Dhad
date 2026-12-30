import greetingsSceneImg from '@/src/assets/images/yemen_g2_greetings_1798661553406.jpg';
import wordDoorImg from '@/src/assets/images/yemen_word_door_1798661554739.jpg';
import wordFireImg from '@/src/assets/images/yemen_word_fire_1798661780674.jpg';
import wordRiceImg from '@/src/assets/images/yemen_word_rice_1798661779847.jpg';
import wordHouseImg from '@/src/assets/images/yemen_word_house_1798661554027.jpg';
import wordRabbitImg from '@/src/assets/images/yemen_word_rabbit_1798661782005.jpg';
import g1GreetingsImg from '@/src/assets/images/yemen_g1_greetings_1798661552910.jpg';
import wordCoffeeImg from '@/src/assets/images/yemen_word_coffee_1798661555009.jpg';
import wordGirlImg from '@/src/assets/images/yemen_word_girl_1798661554339.jpg';
import wordDomeImg from '@/src/assets/images/yemen_word_dome_1798661781587.jpg';
import wordFigImg from '@/src/assets/images/yemen_word_fig_1798661779735.jpg';
import yemenG3GreetingsImg from '@/src/assets/images/yemen_g3_greetings_1798660658816.jpg';
import yemenStairsImg from '@/src/assets/images/yemen_word_stairs_1798660658636.jpg';
import yemenTeacherImg from '@/src/assets/images/yemen_word_teacher_1798660658932.jpg';
import yemenBananasImg from '@/src/assets/images/yemen_word_bananas_1798660659508.jpg';
import yemenFlowersImg from '@/src/assets/images/yemen_word_flowers_1798660659686.jpg';
import yemenDonkeyImg from '@/src/assets/images/yemen_word_donkey_1798660673190.jpg';
import yemenChickenImg from '@/src/assets/images/yemen_word_chicken_1798660674365.jpg';
import yemenJambiyaImg from '@/src/assets/images/yemen_word_jambiya_1798660674370.jpg';
import yemenSchoolImg from '@/src/assets/images/yemen_word_school_1798660675032.jpg';
import yemenCoupleImg from '@/src/assets/images/yemen_word_couple_1798660673541.jpg';
import yemenSiblingsImg from '@/src/assets/images/yemen_word_siblings_1798660688402.jpg';
import yemenSisterImg from '@/src/assets/images/yemen_word_sister_1798660689856.jpg';
import yemenWallImg from '@/src/assets/images/yemen_word_wall_1798660689982.jpg';
import yemenG4GreetingsImg from '@/src/assets/images/yemen_g4_greetings_1798662467936.jpg';
import yemenSunImg from '@/src/assets/images/yemen_word_sun_1798662468064.jpg';
import yemenRamadanImg from '@/src/assets/images/yemen_word_ramadan_1798662468327.jpg';
import yemenBusImg from '@/src/assets/images/yemen_word_bus_1798662468955.jpg';
import yemenBedImg from '@/src/assets/images/yemen_word_bed_1798662468883.jpg';
import yemenFamilyImg from '@/src/assets/images/yemen_word_family_1798662469696.jpg';
import yemenG5GreetingsImg from '@/src/assets/images/yemen_g5_greetings_1798663237674.jpg';
import yemenPenImg from '@/src/assets/images/yemen_word_pen_1798663238088.jpg';
import yemenBookImg from '@/src/assets/images/yemen_word_book_1798663239343.jpg';
import yemenNotebookImg from '@/src/assets/images/yemen_word_notebook_1798663239486.jpg';
import yemenDogImg from '@/src/assets/images/yemen_word_dog_1798663239699.jpg';
import yemenNetImg from '@/src/assets/images/yemen_word_net_1798663239522.jpg';
import yemenG6GreetingsImg from '@/src/assets/images/yemen_g6_greetings_1798663929936.jpg';
import yemenDirectorImg from '@/src/assets/images/yemen_word_director_1798663930715.jpg';
import yemenEnvelopeImg from '@/src/assets/images/yemen_word_envelope_1798663930756.jpg';
import yemenCrowImg from '@/src/assets/images/yemen_word_crow_1798663931018.jpg';
import yemenTableImg from '@/src/assets/images/yemen_word_table_1798663931883.jpg';
import yemenFishImg from '@/src/assets/images/yemen_word_fish_1798663931795.jpg';
import yemenVowBannerImg from '@/src/assets/images/yemen_vow_banner_1798664558983.jpg';
import yemenMotherImg from '@/src/assets/images/yemen_word_mother_1798664560532.jpg';
import yemenOrangesImg from '@/src/assets/images/yemen_word_oranges_1798664561091.jpg';
import yemenRoomImg from '@/src/assets/images/yemen_word_room_1798664562025.jpg';
import yemenChildImg from '@/src/assets/images/yemen_word_child_1798664561954.jpg';
import yemenRiyalImg from '@/src/assets/images/yemen_word_riyal_1798664561942.jpg';
import yemenLongVowBannerImg from '@/src/assets/images/yemen_longvow_banner_1798665207716.jpg';
import yemenSouqImg from '@/src/assets/images/yemen_word_souq_1798665207516.jpg';
import yemenMosqueImg from '@/src/assets/images/yemen_word_mosque_1798665208369.jpg';
import yemenUniversityImg from '@/src/assets/images/yemen_word_university_1798665208967.jpg';
import yemenHousesImg from '@/src/assets/images/yemen_word_houses_1798665210132.jpg';
import yemenQamariyaImg from '@/src/assets/images/yemen_word_qamariya_1798665209580.jpg';
import yemenStoryBannerImg from '@/src/assets/images/yemen_story_banner_1798665959319.jpg';
import yemenStoryFathaImg from '@/src/assets/images/yemen_story_fatha_1798665957282.jpg';
import yemenStoryDammaImg from '@/src/assets/images/yemen_story_damma_1798665957978.jpg';
import yemenStoryKasraImg from '@/src/assets/images/yemen_story_kasra_1798665957713.jpg';
import yemenStorySukoonImg from '@/src/assets/images/yemen_story_sukoon_1798665959960.jpg';
import yemenStorySukoonRuleImg from '@/src/assets/images/yemen_story_sukoon_rule_1798665958586.jpg';

export interface DialogueMoment {
  id: string;
  labelAr: string;
  labelEn: string;
  phraseAr: string;
  responseAr: string;
  transliteration: string;
  meaningEn: string;
}

export interface LetterFormRow {
  letter: string;
  nameAr: string;
  alone: string;
  initial: string;
  middle: string;
  end: string;
  together: string;
  isNonConnecting?: boolean;
  correctedNote?: boolean;
}

export interface VowelMatrixRow {
  letter: string;
  cells: {
    text: string;
    speak: string;
    labelEn: string;
  }[];
}

export type BlendingGlyph =
  | 'ana'
  | 'anta'
  | 'anti'
  | 'thobe'
  | 'cold'
  | 'body'
  | 'board'
  | 'hand'
  | 'eye'
  | 'year'
  | 'snow'
  | 'lock'
  | 'ball'
  | 'ear'
  | 'foot'
  | 'train'
  | 'passport'
  | 'classroom'
  | 'airport'
  | 'library'
  | 'bag'
  | 'road'
  | 'street'
  | 'wall'
  | 'dinar'
  | 'letters'
  | 'picture'
  | 'whale'
  | 'perfume'
  | 'judge';

export interface BlendingWordCard {
  id: string;
  parts: string[];
  result: string;
  plainResult: string;
  transliteration: string;
  meaningAr: string;
  meaningEn: string;
  image?: string;
  imageZoom?: boolean;
  glyph?: BlendingGlyph;
  accentHex: string;
}

export interface WordBuildExercise {
  id: string;
  parts: string[];
  answer: string;
  acceptedAnswers: string[];
  transliteration: string;
  meaningAr: string;
  meaningEn: string;
  image?: string;
  imageZoom?: boolean;
  glyph?: BlendingGlyph;
  hintAr: string;
  hintEn: string;
}

export interface WordSplitExercise {
  id: string;
  word: string;
  letters: string[];
  meaningAr: string;
  meaningEn: string;
  example?: boolean;
}

export interface TaaMarbutaExample {
  id: string;
  baseWord: string;
  baseMeaningAr: string;
  baseMeaningEn: string;
  feminineWord: string;
  feminineMeaningAr: string;
  feminineMeaningEn: string;
  formGlyph: 'ة' | 'ـة';
  image?: string;
}

export interface ShortVowelGuideItem {
  id: string;
  mark: string;
  nameAr: string;
  nameEn: string;
  example: string;
  speak: string;
  soundHint: string;
  accentHex: string;
}

export interface LongVowelExampleCard {
  id: string;
  syllable: string;
  word: string;
  speak: string;
  vowelType: 'alif' | 'waw' | 'ya';
  meaningAr: string;
  meaningEn: string;
  image?: string;
  glyph?: BlendingGlyph;
  accentHex: string;
  noteAr?: string;
}

export interface VowelDrillItem {
  id: string;
  group: 'damma' | 'kasra' | 'fatha' | 'long_fix' | 'long_pick';
  groupTitleAr: string;
  groupTitleEn: string;
  prompt: string;
  promptLabelAr: string;
  correct: string;
  options: string[];
  meaningAr: string;
  meaningEn: string;
  image?: string;
  glyph?: BlendingGlyph;
}

export interface StoryChapterItem {
  id: string;
  orderLabelAr: string;
  orderLabelEn: string;
  nameAr: string;
  nameEn: string;
  mark: string;
  storyAr: string;
  storyEn: string;
  speakAr: string;
  examples: { text: string; speak: string }[];
  image: string;
  accentHex: string;
  softBgHex: string;
  extraNoteAr?: string;
  extraNoteEn?: string;
}

export interface SukoonStoryBox {
  titleAr: string;
  titleEn: string;
  narrationAr: string;
  narrationEn: string;
  speakAr: string;
  image: string;
  pairs: {
    id: string;
    moving: string;
    sukoon: string;
    combined: string;
    wordHintAr: string;
    wordHintEn: string;
    speak: string;
    accentHex: string;
  }[];
}

export interface TextbookLessonData {
  lessonId: string;
  unitLabelAr: string;
  unitLabelEn: string;
  bookNameAr: string;
  bookNameEn: string;
  pageRangeAr: string;
  pageRangeEn: string;
  greetingImage: string;
  bannerTitleAr?: string;
  bannerTitleEn?: string;
  bannerMetaAr?: string;
  bannerMetaEn?: string;
  dialogues: DialogueMoment[];
  alphabetOverview?: { glyph: string; speak: string }[];
  shortVowelsGuide?: ShortVowelGuideItem[];
  longVowelsGuide?: LongVowelExampleCard[];
  longVowelsCorrectionNoteAr?: string;
  longVowelsCorrectionNoteEn?: string;
  storyChapters?: StoryChapterItem[];
  sukoonStoryBox?: SukoonStoryBox;
  vowelMatrixMode?: 'short' | 'long';
  vowelMatrixTitleAr?: string;
  vowelMatrixTitleEn?: string;
  vowelMatrixMetaAr?: string;
  vowelMatrixMetaEn?: string;
  vowelDrills?: VowelDrillItem[];
  introLetters: { glyph: string; nameAr: string; speak: string }[];
  letterForms: LetterFormRow[];
  letterFormsCorrectionNoteAr?: string;
  letterFormsCorrectionNoteEn?: string;
  vowelMatrix: VowelMatrixRow[];
  blendingWords: BlendingWordCard[];
  taaMarbutaExamples?: TaaMarbutaExample[];
  wordBuildExercises: WordBuildExercise[];
  wordSplitExercises?: WordSplitExercise[];
  traceLetters: string[];
  copyWords: string[];
}

export const TEXTBOOK_LESSONS: Record<string, TextbookLessonData> = {
  lsn_abc_l1_03: {
    lessonId: 'lsn_abc_l1_03',
    unitLabelAr: 'الوحدة الأولى · الحروف',
    unitLabelEn: 'Unit 1 · Arabic Letters',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 6–10',
    pageRangeEn: 'pp. 6–10',
    greetingImage: greetingsSceneImg,
    dialogues: [
      {
        id: 'dlg_1',
        labelAr: 'المشهد ١ · تحية الرجلين في صنعاء القديمة',
        labelEn: 'Scene 1 · Greeting in Old Sana’a',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، أَنَا بِخَيْرٍ وَالْحَمْدُ لِلَّهِ.',
        transliteration: 'As-salāmu ʿalaykum, kayfa ḥāluka? — Wa ʿalaykumu s-salām, anā bi-khayr.',
        meaningEn: 'Peace be upon you, how are you? — And upon you be peace, I am well.',
      },
      {
        id: 'dlg_2',
        labelAr: 'المشهد ٢ · تحية السيدتين عند باب القَمَرِيّة',
        labelEn: 'Scene 2 · Greeting by the Qamariya Door',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ، أَهْلاً بِكِ!',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، أَنْتِ طَالِبَةٌ؟ نَعَمْ، أَنَا طَالِبَةٌ.',
        transliteration: 'As-salāmu ʿalaykum, ahlan biki! — Anti ṭāliba? Naʿam, anā ṭāliba.',
        meaningEn: 'Hello, welcome! — Are you a student? Yes, I am a student.',
      },
      {
        id: 'dlg_3',
        labelAr: 'المشهد ٣ · الطالب والمعلم في الفناء الصنعاني',
        labelEn: 'Scene 3 · Student & Teacher in Courtyard',
        phraseAr: 'أَهْلاً وَسَهْلاً، مَا اسْمُكَ؟',
        responseAr: 'أَنَا نَذِيرٌ، أَدْرُسُ الْعَرَبِيَّةَ.',
        transliteration: 'Ahlan wa sahlan, mā ismuka? — Anā Nadhīr, adrusu l-ʿarabiyyah.',
        meaningEn: 'Welcome, what is your name? — I am Nadhir, I study Arabic.',
      },
    ],
    introLetters: [
      { glyph: 'أَ', nameAr: 'ألف', speak: 'أَ' },
      { glyph: 'ا', nameAr: 'ألف مد', speak: 'آ' },
      { glyph: 'دَ', nameAr: 'دال', speak: 'دَ' },
      { glyph: 'ذَ', nameAr: 'ذال', speak: 'ذَ' },
      { glyph: 'رَ', nameAr: 'راء', speak: 'رَ' },
      { glyph: 'زَ', nameAr: 'زاي', speak: 'زَ' },
      { glyph: 'وَ', nameAr: 'واو', speak: 'وَ' },
    ],
    letterForms: [
      { letter: 'أ', nameAr: 'ألف (همزة)', alone: 'أ', initial: 'أ', middle: 'ـأ', end: 'ـأ', together: 'أأأ', isNonConnecting: true },
      { letter: 'ا', nameAr: 'ألف (مد)', alone: 'ا', initial: 'ا', middle: 'ـا', end: 'ـا', together: 'ااا', isNonConnecting: true },
      { letter: 'د', nameAr: 'دال', alone: 'د', initial: 'د', middle: 'ـد', end: 'ـد', together: 'ددد', isNonConnecting: true },
      { letter: 'ذ', nameAr: 'ذال', alone: 'ذ', initial: 'ذ', middle: 'ـذ', end: 'ـذ', together: 'ذذذ', isNonConnecting: true },
      { letter: 'ر', nameAr: 'راء', alone: 'ر', initial: 'ر', middle: 'ـر', end: 'ـر', together: 'ررر', isNonConnecting: true },
      { letter: 'ز', nameAr: 'زاي', alone: 'ز', initial: 'ز', middle: 'ـز', end: 'ـز', together: 'ززز', isNonConnecting: true },
      { letter: 'و', nameAr: 'واو', alone: 'و', initial: 'و', middle: 'ـو', end: 'ـو', together: 'ووو', isNonConnecting: true, correctedNote: true },
    ],
    letterFormsCorrectionNoteAr:
      'تم تصحيح خطأ مطبعي بسيط في النسخة الورقية (ص 7 و8) حيث ظهرت أشكال حرف «ز» في صف حرف «و» — الجدول أعلاه يعرض الأشكال الصحيحة لحرف الواو.',
    letterFormsCorrectionNoteEn:
      'Corrected a small typo from the printed PDF (pp. 7–8) where forms of ز were shown on the و row. The table above displays the accurate shapes of و.',
    vowelMatrix: [
      {
        letter: 'أ',
        cells: [
          { text: 'أَ', speak: 'أَ', labelEn: 'a' },
          { text: 'إِ', speak: 'إِ', labelEn: 'i' },
          { text: 'أُ', speak: 'أُ', labelEn: 'u' },
          { text: 'أَأْ', speak: 'أَأْ', labelEn: 'a’' },
        ],
      },
      {
        letter: 'ا',
        cells: [
          { text: 'ا', speak: 'آ', labelEn: 'ā' },
          { text: 'ا', speak: 'آ', labelEn: 'ā' },
          { text: 'ا', speak: 'آ', labelEn: 'ā' },
          { text: 'ا', speak: 'آ', labelEn: 'ā' },
        ],
      },
      {
        letter: 'د',
        cells: [
          { text: 'دَ', speak: 'دَ', labelEn: 'da' },
          { text: 'دِ', speak: 'دِ', labelEn: 'di' },
          { text: 'دُ', speak: 'دُ', labelEn: 'du' },
          { text: 'دَدْ', speak: 'دَدْ', labelEn: 'dad' },
        ],
      },
      {
        letter: 'ذ',
        cells: [
          { text: 'ذَ', speak: 'ذَ', labelEn: 'dha' },
          { text: 'ذِ', speak: 'ذِ', labelEn: 'dhi' },
          { text: 'ذُ', speak: 'ذُ', labelEn: 'dhu' },
          { text: 'ذَذْ', speak: 'ذَذْ', labelEn: 'dhadh' },
        ],
      },
      {
        letter: 'ر',
        cells: [
          { text: 'رَ', speak: 'رَ', labelEn: 'ra' },
          { text: 'رِ', speak: 'رِ', labelEn: 'ri' },
          { text: 'رُ', speak: 'رُ', labelEn: 'ru' },
          { text: 'رَرْ', speak: 'رَرْ', labelEn: 'rar' },
        ],
      },
      {
        letter: 'ز',
        cells: [
          { text: 'زَ', speak: 'زَ', labelEn: 'za' },
          { text: 'زِ', speak: 'زِ', labelEn: 'zi' },
          { text: 'زُ', speak: 'زُ', labelEn: 'zu' },
          { text: 'زَزْ', speak: 'زَزْ', labelEn: 'zaz' },
        ],
      },
      {
        letter: 'و',
        cells: [
          { text: 'وَ', speak: 'وَ', labelEn: 'wa' },
          { text: 'وِ', speak: 'وِ', labelEn: 'wi' },
          { text: 'وُ', speak: 'وُ', labelEn: 'wu' },
          { text: 'وَوْ', speak: 'وَوْ', labelEn: 'waw' },
        ],
      },
    ],
    blendingWords: [
      {
        id: 'bw_ruz',
        parts: ['رُ', 'ز'],
        result: 'رُز',
        plainResult: 'رز',
        transliteration: 'Ruz',
        meaningAr: 'أرز / رُز',
        meaningEn: 'Rice',
        image: wordRiceImg,
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_ana',
        parts: ['أَ', 'نَ', 'ا'],
        result: 'أَنَا',
        plainResult: 'أنا',
        transliteration: 'Anā',
        meaningAr: 'ضمير المتكلم (أنا)',
        meaningEn: 'I / Me',
        glyph: 'ana',
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_anta',
        parts: ['أَ', 'نْ', 'تَ'],
        result: 'أَنْتَ',
        plainResult: 'أنتَ',
        transliteration: 'Anta',
        meaningAr: 'ضمير المخاطب (مذكر)',
        meaningEn: 'You (masculine)',
        glyph: 'anta',
        accentHex: '#D9A81F',
      },
      {
        id: 'bw_anti',
        parts: ['أَ', 'نْ', 'تِ'],
        result: 'أَنْتِ',
        plainResult: 'أنتِ',
        transliteration: 'Anti',
        meaningAr: 'ضمير المخاطب (مؤنث)',
        meaningEn: 'You (feminine)',
        glyph: 'anti',
        accentHex: '#F27A5E',
      },
      {
        id: 'bw_nar',
        parts: ['نَ', 'ا', 'ر'],
        result: 'نَار',
        plainResult: 'نار',
        transliteration: 'Nār',
        meaningAr: 'نار',
        meaningEn: 'Fire',
        image: wordFireImg,
        accentHex: '#F27A5E',
      },
      {
        id: 'bw_bab',
        parts: ['بَ', 'ا', 'ب'],
        result: 'بَاب',
        plainResult: 'باب',
        transliteration: 'Bāb',
        meaningAr: 'بَاب (صنعاء القديمة)',
        meaningEn: 'Carved Sana’a Door',
        image: wordDoorImg,
        accentHex: '#2F5D46',
      },
    ],
    wordBuildExercises: [
      {
        id: 'wb_thobe',
        parts: ['ثَ', 'وْ', 'ب'],
        answer: 'ثَوْب',
        acceptedAnswers: ['ثوب', 'ثَوْب', 'ثَوْبٌ'],
        transliteration: 'Thawb',
        meaningAr: 'ثوب',
        meaningEn: 'Garment / Thobe',
        glyph: 'thobe',
        hintAr: 'اكتب الكلمة المتصلة من الحروف الثلاثة: ث + و + ب',
        hintEn: 'Combine ث + و + ب (note that و does not connect to ب).',
      },
      {
        id: 'wb_dar',
        parts: ['دَ', 'ا', 'ر'],
        answer: 'دَار',
        acceptedAnswers: ['دار', 'دَار', 'دَارٌ'],
        transliteration: 'Dār',
        meaningAr: 'دَار / بيت صنعاني',
        meaningEn: 'Yemeni Tower House',
        image: wordHouseImg,
        hintAr: 'كل حروف هذه الكلمة غير متصلة بما بعدها: د ا ر',
        hintEn: 'All three letters are non-connecting: د ا ر.',
      },
      {
        id: 'wb_barid',
        parts: ['بَ', 'ا', 'رِ', 'د'],
        answer: 'بَارِد',
        acceptedAnswers: ['بارد', 'بَارِد', 'بَارِدٌ'],
        transliteration: 'Bārid',
        meaningAr: 'بارد',
        meaningEn: 'Cold',
        glyph: 'cold',
        hintAr: 'تتصل الباء بالألف فقط، ولا تتصل الألف أو الراء بما بعدهما.',
        hintEn: 'ب connects to ا, while ا and ر stay separated from the next letter.',
      },
      {
        id: 'wb_arnab',
        parts: ['أَ', 'رْ', 'نَ', 'ب'],
        answer: 'أَرْنَب',
        acceptedAnswers: ['أرنب', 'ارنب', 'أَرْنَب', 'أَرْنَبٌ'],
        transliteration: 'Arnab',
        meaningAr: 'أرنب',
        meaningEn: 'Rabbit',
        image: wordRabbitImg,
        hintAr: 'الألف والراء منفصلتان، والنون تتصل بالباء: أ ر نب',
        hintEn: 'أ and ر do not connect forward, while ن connects to ب.',
      },
    ],
    traceLetters: ['أ', 'ا', 'د', 'ذ', 'ر', 'ز', 'و'],
    copyWords: ['باب', 'أنا', 'أرنب', 'ثوب', 'بارد', 'نار', 'نذير', 'دار'],
  },
  lsn_abc_l1_02: {
    lessonId: 'lsn_abc_l1_02',
    unitLabelAr: 'الوحدة الأولى · الحروف',
    unitLabelEn: 'Unit 1 · Arabic Letters',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 1–5',
    pageRangeEn: 'pp. 1–5',
    greetingImage: g1GreetingsImg,
    dialogues: [
      {
        id: 'g1_dlg_1',
        labelAr: 'المشهد ١ · تحية الجارتين عند القَمَرِيّة',
        labelEn: 'Scene 1 · Yemeni Neighbors Greeting',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ، أَهْلاً بِكِ!',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، كَيْفَ حَالُكِ؟',
        transliteration: 'As-salāmu ʿalaykum, ahlan biki! — Wa ʿalaykumu s-salām, kayfa ḥāluki?',
        meaningEn: 'Peace be upon you, welcome! — And upon you be peace, how are you?',
      },
      {
        id: 'g1_dlg_2',
        labelAr: 'المشهد ٢ · تحية الصديقين في صنعاء القديمة',
        labelEn: 'Scene 2 · Friends in Old Sana’a',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ يَا أَخِي!',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، أَنَا بِخَيْرٍ وَالْحَمْدُ لِلَّهِ.',
        transliteration: 'As-salāmu ʿalaykum yā akhī! — Wa ʿalaykumu s-salām, anā bi-khayr.',
        meaningEn: 'Hello my brother! — Hello, I am doing well.',
      },
      {
        id: 'g1_dlg_3',
        labelAr: 'المشهد ٣ · العائلة في المجلس الصنعاني',
        labelEn: 'Scene 3 · Family in Sana’a Home',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ، أَنَا فِي الْبَيْتِ!',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، أَهْلاً وَسَهْلاً بِكَ يَا أَبِي.',
        transliteration: 'As-salāmu ʿalaykum, anā fī l-bayt! — Ahlan wa sahlan yā abī.',
        meaningEn: 'Hello, I am home! — Welcome home, Dad.',
      },
      {
        id: 'g1_dlg_4',
        labelAr: 'المشهد ٤ · الطالب والمعلمة في فناء المدرسة',
        labelEn: 'Scene 4 · Student & Teacher',
        phraseAr: 'مَرْحَبًا يَا أُسْتَاذَةُ، أَنَا طَالِبٌ جَدِيدٌ.',
        responseAr: 'أَهْلاً بِكَ فِي دَرْسِ الْعَرَبِيَّةِ!',
        transliteration: 'Marḥaban yā ustādha, anā ṭālibun jadīd. — Ahlan bika fī darsi l-ʿarabiyyah!',
        meaningEn: 'Hello teacher, I am a new student. — Welcome to Arabic class!',
      },
    ],
    alphabetOverview: [
      { glyph: 'أَ', speak: 'أَ' }, { glyph: 'ا', speak: 'آ' }, { glyph: 'بَ', speak: 'بَ' },
      { glyph: 'تَ', speak: 'تَ' }, { glyph: 'ثَ', speak: 'ثَ' }, { glyph: 'جَ', speak: 'جَ' },
      { glyph: 'حَ', speak: 'حَ' }, { glyph: 'خَ', speak: 'خَ' }, { glyph: 'دَ', speak: 'دَ' },
      { glyph: 'ذَ', speak: 'ذَ' }, { glyph: 'رَ', speak: 'رَ' }, { glyph: 'زَ', speak: 'زَ' },
      { glyph: 'سَ', speak: 'سَ' }, { glyph: 'شَ', speak: 'شَ' }, { glyph: 'صَ', speak: 'صَ' },
      { glyph: 'ضَ', speak: 'ضَ' }, { glyph: 'طَ', speak: 'طَ' }, { glyph: 'ظَ', speak: 'ظَ' },
      { glyph: 'عَ', speak: 'عَ' }, { glyph: 'غَ', speak: 'غَ' }, { glyph: 'فَ', speak: 'فَ' },
      { glyph: 'قَ', speak: 'قَ' }, { glyph: 'كَ', speak: 'كَ' }, { glyph: 'لَ', speak: 'لَ' },
      { glyph: 'مَ', speak: 'مَ' }, { glyph: 'نَ', speak: 'نَ' }, { glyph: 'هَ', speak: 'هَ' },
      { glyph: 'وَ', speak: 'وَ' }, { glyph: 'يَ', speak: 'يَ' },
    ],
    introLetters: [
      { glyph: 'ب', nameAr: 'باء', speak: 'بَ' },
      { glyph: 'ت', nameAr: 'تاء', speak: 'تَ' },
      { glyph: 'ث', nameAr: 'ثاء', speak: 'ثَ' },
      { glyph: 'ن', nameAr: 'نون', speak: 'نَ' },
      { glyph: 'ي', nameAr: 'ياء', speak: 'يَ' },
    ],
    letterForms: [
      { letter: 'ب', nameAr: 'باء', alone: 'ب', initial: 'بـ', middle: 'ـبـ', end: 'ـب', together: 'ببب' },
      { letter: 'ت', nameAr: 'تاء', alone: 'ت', initial: 'تـ', middle: 'ـتـ', end: 'ـت', together: 'تتت' },
      { letter: 'ث', nameAr: 'ثاء', alone: 'ث', initial: 'ثـ', middle: 'ـثـ', end: 'ـث', together: 'ثثث' },
      { letter: 'ن', nameAr: 'نون', alone: 'ن', initial: 'نـ', middle: 'ـنـ', end: 'ـن', together: 'ننن' },
      { letter: 'ي', nameAr: 'ياء', alone: 'ي', initial: 'يـ', middle: 'ـيـ', end: 'ـي', together: 'ييي' },
    ],
    vowelMatrix: [
      {
        letter: 'ب',
        cells: [
          { text: 'بَ', speak: 'بَ', labelEn: 'ba' },
          { text: 'بِ', speak: 'بِ', labelEn: 'bi' },
          { text: 'بُ', speak: 'بُ', labelEn: 'bu' },
          { text: 'بَبْ', speak: 'بَبْ', labelEn: 'bab' },
        ],
      },
      {
        letter: 'ت',
        cells: [
          { text: 'تَ', speak: 'تَ', labelEn: 'ta' },
          { text: 'تِ', speak: 'تِ', labelEn: 'ti' },
          { text: 'تُ', speak: 'تُ', labelEn: 'tu' },
          { text: 'تَتْ', speak: 'تَتْ', labelEn: 'tat' },
        ],
      },
      {
        letter: 'ث',
        cells: [
          { text: 'ثَ', speak: 'ثَ', labelEn: 'tha' },
          { text: 'ثِ', speak: 'ثِ', labelEn: 'thi' },
          { text: 'ثُ', speak: 'ثُ', labelEn: 'thu' },
          { text: 'ثَثْ', speak: 'ثَثْ', labelEn: 'thath' },
        ],
      },
      {
        letter: 'ن',
        cells: [
          { text: 'نَ', speak: 'نَ', labelEn: 'na' },
          { text: 'نِ', speak: 'نِ', labelEn: 'ni' },
          { text: 'نُ', speak: 'نُ', labelEn: 'nu' },
          { text: 'نَنْ', speak: 'نَنْ', labelEn: 'nan' },
        ],
      },
      {
        letter: 'ي',
        cells: [
          { text: 'يَ', speak: 'يَ', labelEn: 'ya' },
          { text: 'يِ', speak: 'يِ', labelEn: 'yi' },
          { text: 'يُ', speak: 'يُ', labelEn: 'yu' },
          { text: 'يَيْ', speak: 'يَيْ', labelEn: 'yay' },
        ],
      },
    ],
    blendingWords: [
      {
        id: 'bw_bun',
        parts: ['بُ', 'ن'],
        result: 'بُن',
        plainResult: 'بن',
        transliteration: 'Bun',
        meaningAr: 'بُن يَمَنِي (قهوة)',
        meaningEn: 'Yemeni Mocha Coffee',
        image: wordCoffeeImg,
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_bayt',
        parts: ['بَ', 'يْ', 'ت'],
        result: 'بَيْت',
        plainResult: 'بيت',
        transliteration: 'Bayt',
        meaningAr: 'بَيْت صَنْعَانِي',
        meaningEn: 'Old Sana’a House',
        image: wordHouseImg,
        accentHex: '#F27A5E',
      },
      {
        id: 'bw_nabi',
        parts: ['نَ', 'بِ', 'ي'],
        result: 'نَبِي',
        plainResult: 'نبي',
        transliteration: 'Nabī',
        meaningAr: 'نَبِي',
        meaningEn: 'Prophet',
        image: wordDomeImg,
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_bint',
        parts: ['بِ', 'نْ', 'ت'],
        result: 'بِنْت',
        plainResult: 'بنت',
        transliteration: 'Bint',
        meaningAr: 'بِنْت',
        meaningEn: 'Girl',
        image: wordGirlImg,
        accentHex: '#D9A81F',
      },
    ],
    wordBuildExercises: [
      {
        id: 'wb_g1_bun',
        parts: ['ب', 'ن'],
        answer: 'بُن',
        acceptedAnswers: ['بن', 'بُن', 'بُنٌ'],
        transliteration: 'Bun',
        meaningAr: 'بُن يَمَنِي',
        meaningEn: 'Yemeni coffee beans',
        image: wordCoffeeImg,
        hintAr: 'صل الباء بالنون لتكوين كلمة «بُن».',
        hintEn: 'Connect ب and ن to form بُن (coffee beans).',
      },
      {
        id: 'wb_g1_bayt',
        parts: ['ب', 'ي', 'ت'],
        answer: 'بَيْت',
        acceptedAnswers: ['بيت', 'بَيْت', 'بَيْتٌ'],
        transliteration: 'Bayt',
        meaningAr: 'بَيْت',
        meaningEn: 'House',
        image: wordHouseImg,
        hintAr: 'جميع حروف كلمة «بَيْت» تتصل ببعضها البعض.',
        hintEn: 'All three letters connect smoothly: ب + ي + ت.',
      },
      {
        id: 'wb_g1_tibn',
        parts: ['ت', 'ب', 'ن'],
        answer: 'تِبْن',
        acceptedAnswers: ['تبن', 'تِبْن', 'تِبْنٌ'],
        transliteration: 'Tibn',
        meaningAr: 'تِبْن',
        meaningEn: 'Straw / Hay',
        hintAr: 'صل التاء بالباء ثم النون: ت + ب + ن.',
        hintEn: 'Connect ت + ب + ن to form تِبْن (hay/straw).',
      },
      {
        id: 'wb_g1_tin',
        parts: ['ت', 'ي', 'ن'],
        answer: 'تِين',
        acceptedAnswers: ['تين', 'تِين', 'تِينٌ'],
        transliteration: 'Tīn',
        meaningAr: 'تِين',
        meaningEn: 'Fig',
        image: wordFigImg,
        hintAr: 'صل التاء بالياء ثم النون لتكوين كلمة «تِين».',
        hintEn: 'Connect ت + ي + ن to form تِين (fig).',
      },
      {
        id: 'wb_g1_nabi',
        parts: ['ن', 'ب', 'ي'],
        answer: 'نَبِي',
        acceptedAnswers: ['نبي', 'نَبِي', 'نَبِيٌّ'],
        transliteration: 'Nabī',
        meaningAr: 'نَبِي',
        meaningEn: 'Prophet',
        image: wordDomeImg,
        hintAr: 'صل النون بالباء ثم الياء: ن + ب + ي.',
        hintEn: 'Connect ن + ب + ي to form نَبِي (prophet).',
      },
    ],
    wordSplitExercises: [
      { id: 'ws_bun', word: 'بُن', letters: ['ب', 'ن'], meaningAr: 'مثال محلول', meaningEn: 'Solved example', example: true },
      { id: 'ws_bayt', word: 'بَيْت', letters: ['ب', 'ي', 'ت'], meaningAr: 'بيت', meaningEn: 'House' },
      { id: 'ws_tibn', word: 'تِبْن', letters: ['ت', 'ب', 'ن'], meaningAr: 'تبن', meaningEn: 'Straw' },
      { id: 'ws_tin', word: 'تِين', letters: ['ت', 'ي', 'ن'], meaningAr: 'تين', meaningEn: 'Fig' },
      { id: 'ws_bint', word: 'بِنْت', letters: ['ب', 'ن', 'ت'], meaningAr: 'بنت', meaningEn: 'Girl' },
      { id: 'ws_nabat', word: 'نَبَت', letters: ['ن', 'ب', 'ت'], meaningAr: 'نبت', meaningEn: 'Sprouted / Grew' },
    ],
    traceLetters: ['ب', 'ت', 'ث', 'ن', 'ي'],
    copyWords: ['بُن', 'بَيْت', 'نَبِي', 'بِنْت'],
  },
  lsn_abc_l1_04: {
    lessonId: 'lsn_abc_l1_04',
    unitLabelAr: 'الوحدة الأولى · الحروف',
    unitLabelEn: 'Unit 1 · Arabic Letters',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 11–17',
    pageRangeEn: 'pp. 11–17',
    greetingImage: yemenG3GreetingsImg,
    dialogues: [
      {
        id: 'g3_dlg_1',
        labelAr: 'المشهد ١ · تحية في أزقة صنعاء القديمة',
        labelEn: 'Scene 1 · Greeting in Old Sana’a',
        phraseAr: 'صَبَاحُ الْخَيْرِ يَا أَخِي، كَيْفَ حَالُكَ؟',
        responseAr: 'صَبَاحُ النُّورِ، بِخَيْرٍ وَالْحَمْدُ لِلَّهِ!',
        transliteration: 'Ṣabāḥ al-khayr yā akhī, kayfa ḥāluka? — Ṣabāḥ an-nūr, bikhayr wal-ḥamdu lillāh!',
        meaningEn: 'Good morning my brother, how are you? — Good morning, well praise be to God!',
      },
      {
        id: 'g3_dlg_2',
        labelAr: 'المشهد ٢ · تحية عند باب القَمَرِيّة',
        labelEn: 'Scene 2 · Greeting by the Qamariya Door',
        phraseAr: 'مَسَاءُ الْخَيْرِ يَا أُخْتِي، مَرْحَباً بِكِ!',
        responseAr: 'مَسَاءُ النُّورِ، أَهْلاً وَسَهْلاً!',
        transliteration: 'Masā’ al-khayr yā ukhtī, marḥaban biki! — Masā’ an-nūr, ahlan wa sahlan!',
        meaningEn: 'Good evening my sister, welcome! — Good evening, welcome!',
      },
      {
        id: 'g3_dlg_3',
        labelAr: 'المشهد ٣ · الترحيب في المدرسة اليمنية',
        labelEn: 'Scene 3 · Welcome at the Yemeni School',
        phraseAr: 'أَهْلاً يَا بُنَيَّ، تَفَضَّلْ إِلَى الصَّفِّ.',
        responseAr: 'شُكْراً يَا أُسْتَاذَتِي، جَزَاكِ اللَّهُ خَيْراً.',
        transliteration: 'Ahlan yā bunayya, tafaḍḍal ilā aṣ-ṣaff. — Shukran yā ustādhatī, jazāki Allāhu khayran.',
        meaningEn: 'Welcome son, please head to class. — Thank you teacher, may God reward you.',
      },
    ],
    introLetters: [
      { glyph: 'ج', nameAr: 'جِيم', speak: 'جِيم' },
      { glyph: 'ح', nameAr: 'حَاء', speak: 'حَاء' },
      { glyph: 'خ', nameAr: 'خَاء', speak: 'خَاء' },
      { glyph: 'ه', nameAr: 'هَاء', speak: 'هَاء' },
      { glyph: 'م', nameAr: 'مِيم', speak: 'مِيم' },
    ],
    letterForms: [
      { letter: 'ج', nameAr: 'جِيم', alone: 'ج', initial: 'جـ', middle: 'ـجـ', end: 'ـج', together: 'ججج' },
      { letter: 'ح', nameAr: 'حَاء', alone: 'ح', initial: 'حـ', middle: 'ـحـ', end: 'ـح', together: 'ححح' },
      { letter: 'خ', nameAr: 'خَاء', alone: 'خ', initial: 'خـ', middle: 'ـخـ', end: 'ـخ', together: 'خخخ' },
      { letter: 'ه', nameAr: 'هَاء', alone: 'ه', initial: 'هـ', middle: 'ـهـ', end: 'ـه', together: 'ههه' },
      { letter: 'م', nameAr: 'مِيم', alone: 'م', initial: 'مـ', middle: 'ـمـ', end: 'ـم', together: 'ممم' },
    ],
    vowelMatrix: [
      {
        letter: 'ج',
        cells: [
          { text: 'جَ', speak: 'جَ', labelEn: 'Ja' },
          { text: 'جِ', speak: 'جِ', labelEn: 'Ji' },
          { text: 'جُ', speak: 'جُ', labelEn: 'Ju' },
          { text: 'جَجْ', speak: 'جَجْ', labelEn: 'Jaj' },
        ],
      },
      {
        letter: 'ح',
        cells: [
          { text: 'حَ', speak: 'حَ', labelEn: 'Ḥa' },
          { text: 'حِ', speak: 'حِ', labelEn: 'Ḥi' },
          { text: 'حُ', speak: 'حُ', labelEn: 'Ḥu' },
          { text: 'حَحْ', speak: 'حَحْ', labelEn: 'Ḥaḥ' },
        ],
      },
      {
        letter: 'خ',
        cells: [
          { text: 'خَ', speak: 'خَ', labelEn: 'Kha' },
          { text: 'خِ', speak: 'خِ', labelEn: 'Khi' },
          { text: 'خُ', speak: 'خُ', labelEn: 'Khu' },
          { text: 'خَخْ', speak: 'خَخْ', labelEn: 'Khakh' },
        ],
      },
      {
        letter: 'ه',
        cells: [
          { text: 'هَ', speak: 'هَ', labelEn: 'Ha' },
          { text: 'هِ', speak: 'هِ', labelEn: 'Hi' },
          { text: 'هُ', speak: 'هُ', labelEn: 'Hu' },
          { text: 'هَهْ', speak: 'هَهْ', labelEn: 'Hah' },
        ],
      },
      {
        letter: 'م',
        cells: [
          { text: 'مَ', speak: 'مَ', labelEn: 'Ma' },
          { text: 'مِ', speak: 'مِ', labelEn: 'Mi' },
          { text: 'مُ', speak: 'مُ', labelEn: 'Mu' },
          { text: 'مَمْ', speak: 'مَمْ', labelEn: 'Mam' },
        ],
      },
    ],
    blendingWords: [
      {
        id: 'bw_g3_akh',
        parts: ['أَ', 'خ'],
        result: 'أَخ',
        plainResult: 'أخ',
        transliteration: 'Akh',
        meaningAr: 'أَخ',
        meaningEn: 'Brother',
        image: yemenSiblingsImg,
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g3_ukht',
        parts: ['أُ', 'خْ', 'ت'],
        result: 'أُخْت',
        plainResult: 'أخت',
        transliteration: 'Ukht',
        meaningAr: 'أُخْت',
        meaningEn: 'Sister',
        image: yemenSisterImg,
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_g3_daraj',
        parts: ['دَ', 'رَ', 'ج'],
        result: 'دَرَج',
        plainResult: 'درج',
        transliteration: 'Daraj',
        meaningAr: 'دَرَج (البيت الصنعاني)',
        meaningEn: 'Stairs (Sana’a house)',
        image: yemenStairsImg,
        accentHex: '#D9A81F',
      },
      {
        id: 'bw_g3_mudarris',
        parts: ['مُ', 'دَ', 'رِّ', 'س'],
        result: 'مُدَرِّس',
        plainResult: 'مدرس',
        transliteration: 'Mudarris',
        meaningAr: 'مُدَرِّس',
        meaningEn: 'Teacher',
        image: yemenTeacherImg,
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g3_mawz',
        parts: ['مَ', 'وْ', 'ز'],
        result: 'مَوْز',
        plainResult: 'موز',
        transliteration: 'Mawz',
        meaningAr: 'مَوْز يَمَنِي',
        meaningEn: 'Yemeni bananas',
        image: yemenBananasImg,
        accentHex: '#D9A81F',
      },
      {
        id: 'bw_g3_zuhoor',
        parts: ['زُ', 'ه', 'و', 'ر'],
        result: 'زُهُور',
        plainResult: 'زهور',
        transliteration: 'Zuhūr',
        meaningAr: 'زُهُور وَرَيْحَان',
        meaningEn: 'Flowers & basil',
        image: yemenFlowersImg,
        accentHex: '#F27A5E',
      },
      {
        id: 'bw_g3_himar',
        parts: ['حِ', 'م', 'ا', 'ر'],
        result: 'حِمَار',
        plainResult: 'حمار',
        transliteration: 'Ḥimār',
        meaningAr: 'حِمَار (مدرجات حراز)',
        meaningEn: 'Donkey (Haraz terraces)',
        image: yemenDonkeyImg,
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_g3_dajaj',
        parts: ['دَ', 'ج', 'ا', 'ج'],
        result: 'دَجَاج',
        plainResult: 'دجاج',
        transliteration: 'Dajāj',
        meaningAr: 'دَجَاج',
        meaningEn: 'Roast chicken',
        image: yemenChickenImg,
        accentHex: '#F27A5E',
      },
      {
        id: 'bw_g3_jambiya',
        parts: ['جَ', 'نْ', 'بِ', 'يَّ', 'ة'],
        result: 'جَنْبِيَّة',
        plainResult: 'جنبية',
        transliteration: 'Janbiyya',
        meaningAr: 'جَنْبِيَّة يَمَنِيَّة',
        meaningEn: 'Yemeni Jambiya',
        image: yemenJambiyaImg,
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g3_huwa',
        parts: ['هُ', 'وَ'],
        result: 'هُوَ',
        plainResult: 'هو',
        transliteration: 'Huwa',
        meaningAr: 'هُوَ (للمذكر)',
        meaningEn: 'He',
        glyph: 'anta',
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g3_hiya',
        parts: ['هِ', 'يَ'],
        result: 'هِيَ',
        plainResult: 'هي',
        transliteration: 'Hiya',
        meaningAr: 'هِيَ (للمؤنث)',
        meaningEn: 'She',
        glyph: 'anti',
        accentHex: '#F27A5E',
      },
      {
        id: 'bw_g3_hadha',
        parts: ['هَ', 'ذ', 'ا'],
        result: 'هَـٰذَا',
        plainResult: 'هذا',
        transliteration: 'Hādhā',
        meaningAr: 'هَـٰذَا (للقريب)',
        meaningEn: 'This',
        glyph: 'ana',
        accentHex: '#D9A81F',
      },
    ],
    taaMarbutaExamples: [
      {
        id: 'tm_zawj',
        baseWord: 'زَوْج',
        baseMeaningAr: 'مذكّر (زوج)',
        baseMeaningEn: 'Husband (masc.)',
        feminineWord: 'زَوْجَة',
        feminineMeaningAr: 'مؤنّث (زوجة)',
        feminineMeaningEn: 'Wife (fem.)',
        formGlyph: 'ة',
        image: yemenCoupleImg,
      },
      {
        id: 'tm_mawz',
        baseWord: 'مَوْز',
        baseMeaningAr: 'جمع (موز)',
        baseMeaningEn: 'Bananas',
        feminineWord: 'مَوْزَة',
        feminineMeaningAr: 'مفرد (موزة واحدة)',
        feminineMeaningEn: 'One banana',
        formGlyph: 'ة',
        image: yemenBananasImg,
      },
      {
        id: 'tm_madrasa',
        baseWord: 'مُدَرِّس',
        baseMeaningAr: 'مُعَلِّم',
        baseMeaningEn: 'Teacher',
        feminineWord: 'مَدْرَسَة',
        feminineMeaningAr: 'مكان التعلّم (تنتهي بـ ـة)',
        feminineMeaningEn: 'School (ends in ـة)',
        formGlyph: 'ـة',
        image: yemenSchoolImg,
      },
    ],
    wordBuildExercises: [
      {
        id: 'wb_g3_sabah',
        parts: ['صَ', 'ب', 'ا', 'ح'],
        answer: 'صَبَاح',
        acceptedAnswers: ['صباح', 'صَبَاح', 'صَبَاحٌ'],
        transliteration: 'Ṣabāḥ',
        meaningAr: 'صَبَاح',
        meaningEn: 'Morning',
        image: yemenG3GreetingsImg,
        hintAr: 'صل الصاد بالباء والألف ثم الحاء: صَبَاح.',
        hintEn: 'Join ص + ب + ا + ح to form صَبَاح (morning).',
      },
      {
        id: 'wb_g3_ladhidh',
        parts: ['لَ', 'ذ', 'ي', 'ذ'],
        answer: 'لَذِيذ',
        acceptedAnswers: ['لذيذ', 'لَذِيذ', 'لَذِيذٌ'],
        transliteration: 'Ladhīdh',
        meaningAr: 'لَذِيذ',
        meaningEn: 'Delicious',
        image: yemenChickenImg,
        hintAr: 'اللام تتصل بالذال، ثم الذال لا تتصل بالياء: لَذِيذ.',
        hintEn: 'ذ does not connect forward, so write لَذِيذ (delicious).',
      },
      {
        id: 'wb_g3_jidar',
        parts: ['جِ', 'د', 'ا', 'ر'],
        answer: 'جِدَار',
        acceptedAnswers: ['جدار', 'جِدَار', 'جِدَارٌ'],
        transliteration: 'Jidār',
        meaningAr: 'جِدَار (صنعاء القديمة)',
        meaningEn: 'Wall (Old Sana’a)',
        image: yemenWallImg,
        hintAr: 'تتصل الجيم بالدال، وتبقى الألف والراء منفصلتين.',
        hintEn: 'ج connects to د, while ا and ر stay separate.',
      },
      {
        id: 'wb_g3_madrasa',
        parts: ['مَ', 'دْ', 'رَ', 'س', 'ة'],
        answer: 'مَدْرَسَة',
        acceptedAnswers: ['مدرسة', 'مدرسه', 'مَدْرَسَة'],
        transliteration: 'Madrasa',
        meaningAr: 'مَدْرَسَة',
        meaningEn: 'School',
        image: yemenSchoolImg,
        hintAr: 'انتبه للتاء المربوطة المتصلة بالسين في نهاية الكلمة: ـة.',
        hintEn: 'Connect Taa Marbuta (ـة) directly after س: مَدْرَسَة.',
      },
      {
        id: 'wb_g3_zawja',
        parts: ['زَ', 'وْ', 'ج', 'ة'],
        answer: 'زَوْجَة',
        acceptedAnswers: ['زوجة', 'زوجه', 'زَوْجَة'],
        transliteration: 'Zawja',
        meaningAr: 'زَوْجَة',
        meaningEn: 'Wife',
        image: yemenCoupleImg,
        hintAr: 'الزاي والواو منفصلتان، وتتصل الجيم بالتاء المربوطة: زَوْجَة.',
        hintEn: 'ز and و stay separate; ج connects to ـة: زَوْجَة.',
      },
    ],
    traceLetters: ['ج', 'ح', 'خ', 'ه', 'م', 'ة'],
    copyWords: ['مَوْز', 'تَمْر', 'زُهُور', 'أُخْت', 'حِمَار', 'جِدَار', 'أَرُز', 'حَمَامَة', 'جَنْبِيَّة', 'دَجَاجَة', 'نَمِر'],
  },
  lsn_abc_l1_05: {
    lessonId: 'lsn_abc_l1_05',
    unitLabelAr: 'الوحدة الأولى · الحروف',
    unitLabelEn: 'Unit 1 · Arabic Letters',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 18–22',
    pageRangeEn: 'pp. 18–22',
    greetingImage: yemenG4GreetingsImg,
    dialogues: [
      {
        id: 'g4_dlg_1',
        labelAr: 'المشهد ١ · الطالبان في الحديقة الصنعانية',
        labelEn: 'Scene 1 · Friends on a Sana’a Bench',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ، هَلْ أَنْتَ طَالِبٌ هُنَا؟',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، نَعَمْ أَنَا طَالِبٌ فِي الصَّفِّ الْأَوَّلِ.',
        transliteration: 'As-salāmu ʿalaykum, hal anta ṭālibun hunā? — Naʿam, anā ṭālibun fī ṣ-ṣaffi l-awwal.',
        meaningEn: 'Peace be upon you, are you a student here? — Yes, I am in the first class.',
      },
      {
        id: 'g4_dlg_2',
        labelAr: 'المشهد ٢ · الطالبتان عند القَمَرِيّة',
        labelEn: 'Scene 2 · Classmates by the Qamariya',
        phraseAr: 'صَبَاحُ الْخَيْرِ يَا أُخْتِي، إِلَى أَيْنَ تَذْهَبِينَ؟',
        responseAr: 'صَبَاحُ النُّورِ، أَذْهَبُ إِلَى الْمَدْرَسَةِ.',
        transliteration: 'Ṣabāḥ al-khayr yā ukhtī, ilā ayna tadhhabīn? — Adhhabu ilā l-madrasah.',
        meaningEn: 'Good morning sister, where are you going? — Good morning, I am going to school.',
      },
      {
        id: 'g4_dlg_3',
        labelAr: 'المشهد ٣ · الترحيب في فناء المدرسة',
        labelEn: 'Scene 3 · Welcome at the School Courtyard',
        phraseAr: 'أَهْلاً بِكَ يَا وَلَدِي، مَا اسْمُكَ؟',
        responseAr: 'اسْمِي صَالِحٌ، أَنَا سَعِيدٌ بِدَرْسِ الْعَرَبِيَّةِ.',
        transliteration: 'Ahlan bika yā waladī, mā ismuka? — Ismī Ṣāliḥ, anā saʿīdun bi-darsi l-ʿarabiyyah.',
        meaningEn: 'Welcome son, what is your name? — My name is Salih, I am happy in Arabic class.',
      },
    ],
    introLetters: [
      { glyph: 'س', nameAr: 'سِين', speak: 'سَ' },
      { glyph: 'ش', nameAr: 'شِين', speak: 'شَ' },
      { glyph: 'ص', nameAr: 'صَاد', speak: 'صَ' },
      { glyph: 'ض', nameAr: 'ضَاد', speak: 'ضَ' },
    ],
    letterForms: [
      { letter: 'س', nameAr: 'سِين', alone: 'س', initial: 'سـ', middle: 'ـسـ', end: 'ـس', together: 'سسسس' },
      { letter: 'ش', nameAr: 'شِين', alone: 'ش', initial: 'شـ', middle: 'ـشـ', end: 'ـش', together: 'شششش' },
      { letter: 'ص', nameAr: 'صَاد', alone: 'ص', initial: 'صـ', middle: 'ـصـ', end: 'ـص', together: 'صصصص' },
      { letter: 'ض', nameAr: 'ضَاد', alone: 'ض', initial: 'ضـ', middle: 'ـضـ', end: 'ـض', together: 'ضضضض' },
    ],
    letterFormsCorrectionNoteAr:
      'تم تنظيف تكرار صف حرف «س» الذي ظهر في نهاية جدول النسخة الورقية (ص ٢٠) لعرض الحروف الأربعة فقط بوضوح.',
    letterFormsCorrectionNoteEn:
      'Removed the duplicate س row from the printed PDF table (p. 20) so all four letters appear cleanly.',
    vowelMatrix: [
      {
        letter: 'س',
        cells: [
          { text: 'سَ', speak: 'سَ', labelEn: 'sa' },
          { text: 'سِ', speak: 'سِ', labelEn: 'si' },
          { text: 'سُ', speak: 'سُ', labelEn: 'su' },
          { text: 'سَسْ', speak: 'سَسْ', labelEn: 'sas' },
        ],
      },
      {
        letter: 'ش',
        cells: [
          { text: 'شَ', speak: 'شَ', labelEn: 'sha' },
          { text: 'شِ', speak: 'شِ', labelEn: 'shi' },
          { text: 'شُ', speak: 'شُ', labelEn: 'shu' },
          { text: 'شَشْ', speak: 'شَشْ', labelEn: 'shash' },
        ],
      },
      {
        letter: 'ص',
        cells: [
          { text: 'صَ', speak: 'صَ', labelEn: 'ṣa' },
          { text: 'صِ', speak: 'صِ', labelEn: 'ṣi' },
          { text: 'صُ', speak: 'صُ', labelEn: 'ṣu' },
          { text: 'صَصْ', speak: 'صَصْ', labelEn: 'ṣaṣ' },
        ],
      },
      {
        letter: 'ض',
        cells: [
          { text: 'ضَ', speak: 'ضَ', labelEn: 'ḍa' },
          { text: 'ضِ', speak: 'ضِ', labelEn: 'ḍi' },
          { text: 'ضُ', speak: 'ضُ', labelEn: 'ḍu' },
          { text: 'ضَضْ', speak: 'ضَضْ', labelEn: 'ḍaḍ' },
        ],
      },
    ],
    blendingWords: [
      {
        id: 'bw_g4_shams',
        parts: ['شَ', 'مْ', 'س'],
        result: 'شَمْس',
        plainResult: 'شمس',
        transliteration: 'Shams',
        meaningAr: 'شَمْس (فوق صنعاء القديمة)',
        meaningEn: 'Sun (over Old Sana’a)',
        image: yemenSunImg,
        accentHex: '#D9A81F',
      },
      {
        id: 'bw_g4_yad',
        parts: ['يَ', 'د'],
        result: 'يَد',
        plainResult: 'يد',
        transliteration: 'Yad',
        meaningAr: 'يَد',
        meaningEn: 'Hand',
        glyph: 'hand',
        accentHex: '#C85337',
      },
      {
        id: 'bw_g4_sana',
        parts: ['سَ', 'نَ', 'ة'],
        result: 'سَنَة',
        plainResult: 'سنة',
        transliteration: 'Sanah',
        meaningAr: 'سَنَة',
        meaningEn: 'Year',
        glyph: 'year',
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_g4_thalj',
        parts: ['ثَ', 'لْ', 'ج'],
        result: 'ثَلْج',
        plainResult: 'ثلج',
        transliteration: 'Thalj',
        meaningAr: 'ثَلْج',
        meaningEn: 'Snow',
        glyph: 'snow',
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_g4_madrasa',
        parts: ['مَ', 'دْ', 'رَ', 'سَ', 'ة'],
        result: 'مَدْرَسَة',
        plainResult: 'مدرسة',
        transliteration: 'Madrasa',
        meaningAr: 'مَدْرَسَة صَنْعَانِيَّة',
        meaningEn: 'Yemeni School',
        image: yemenSchoolImg,
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g4_usra',
        parts: ['أُ', 'سْ', 'رَ', 'ة'],
        result: 'أُسْرَة',
        plainResult: 'أسرة',
        transliteration: 'Usrah',
        meaningAr: 'أُسْرَة يَمَنِيَّة',
        meaningEn: 'Yemeni Family',
        image: yemenFamilyImg,
        accentHex: '#C85337',
      },
    ],
    wordBuildExercises: [
      {
        id: 'wb_g4_jism',
        parts: ['جِ', 'سْ', 'م'],
        answer: 'جِسْم',
        acceptedAnswers: ['جسم', 'جِسْم', 'جِسْمٌ'],
        transliteration: 'Jism',
        meaningAr: 'جِسْم',
        meaningEn: 'Body',
        glyph: 'body',
        hintAr: 'جميع حروف كلمة «جِسْم» تتصل ببعضها: ج + س + م.',
        hintEn: 'All three letters connect smoothly: ج + س + م (body).',
      },
      {
        id: 'wb_g4_bas',
        parts: ['ب', 'ا', 'ص'],
        answer: 'بَاص',
        acceptedAnswers: ['باص', 'بَاص', 'بَاصٌ'],
        transliteration: 'Bāṣ',
        meaningAr: 'بَاص (حافلة)',
        meaningEn: 'Bus',
        image: yemenBusImg,
        hintAr: 'تتصل الباء بالألف فقط، ولا تتصل الألف بالصاد: بَا ص.',
        hintEn: 'ب connects to ا, while ا stays separate from ص: بَاص.',
      },
      {
        id: 'wb_g4_ramadan',
        parts: ['رَ', 'مَ', 'ض', 'ا', 'ن'],
        answer: 'رَمَضَان',
        acceptedAnswers: ['رمضان', 'رَمَضَان', 'رَمَضَانُ'],
        transliteration: 'Ramaḍān',
        meaningAr: 'رَمَضَان',
        meaningEn: 'Ramadan',
        image: yemenRamadanImg,
        hintAr: 'الراء لا تتصل بالميم، وتتصل الميم بالضاد والألف: رَ مَضَا ن.',
        hintEn: 'ر stays separate; م connects to ض and ا, followed by ن.',
      },
      {
        id: 'wb_g4_sarir',
        parts: ['سَ', 'ر', 'ي', 'ر'],
        answer: 'سَرِير',
        acceptedAnswers: ['سرير', 'سَرِير', 'سَرِيرٌ'],
        transliteration: 'Sarīr',
        meaningAr: 'سَرِير',
        meaningEn: 'Bed',
        image: yemenBedImg,
        hintAr: 'تتصل السين بالراء، ثم تتصل الياء بالراء الأخيرة: سَرِ ير.',
        hintEn: 'س connects to ر; then ي connects to the final ر: سَرِير.',
      },
      {
        id: 'wb_g4_sabbura',
        parts: ['سَ', 'بُّ', 'و', 'ر', 'ة'],
        answer: 'سَبُّورَة',
        acceptedAnswers: ['سبورة', 'سبوره', 'سَبُّورَة'],
        transliteration: 'Sabbūrah',
        meaningAr: 'سَبُّورَة',
        meaningEn: 'Blackboard',
        glyph: 'board',
        hintAr: 'تتصل السين بالباء والواو، وتبقى الراء والتاء المربوطة منفصلتين.',
        hintEn: 'س connects to ب and و; ر and ة stay separate at the end.',
      },
    ],
    traceLetters: ['س', 'ش', 'ص', 'ض'],
    copyWords: ['شَمْس', 'جِسْم', 'بَاص', 'رَمَضَان', 'سَرِير', 'سَبُّورَة', 'يَد', 'سَنَة', 'ثَلْج', 'أُسْرَة'],
  },
  lsn_abc_l1_06: {
    lessonId: 'lsn_abc_l1_06',
    unitLabelAr: 'الوحدة الأولى · الحروف',
    unitLabelEn: 'Unit 1 · Arabic Letters',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 24–27',
    pageRangeEn: 'pp. 24–27',
    greetingImage: yemenG5GreetingsImg,
    dialogues: [
      {
        id: 'g5_dlg_1',
        labelAr: 'المشهد ١ · تحية في سوق صنعاء القديمة',
        labelEn: 'Scene 1 · Greeting in Old Sana’a',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ، أَهْلاً بِكَ يَا أَخِي!',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، شُكْراً لَكَ، كَيْفَ حَالُكَ؟',
        transliteration: 'As-salāmu ʿalaykum, ahlan bika yā akhī! — Shukran laka, kayfa ḥāluka?',
        meaningEn: 'Peace be upon you, welcome brother! — Thank you, how are you?',
      },
      {
        id: 'g5_dlg_2',
        labelAr: 'المشهد ٢ · الزميلتان عند القَمَرِيّة',
        labelEn: 'Scene 2 · Classmates by the Qamariya',
        phraseAr: 'هَلْ هَـٰذَا كِتَابُكِ الْجَدِيدُ؟',
        responseAr: 'نَعَمْ، هَـٰذَا كِتَابِي وَهَـٰذَا دَفْتَرِي.',
        transliteration: 'Hal hādhā kitābuki l-jadīd? — Naʿam, hādhā kitābī wa hādhā daftarī.',
        meaningEn: 'Is this your new book? — Yes, this is my book and this is my notebook.',
      },
      {
        id: 'g5_dlg_3',
        labelAr: 'المشهد ٣ · الطالب والمعلمة في فناء المدرسة',
        labelEn: 'Scene 3 · Student & Teacher in Courtyard',
        phraseAr: 'مَرْحَبًا يَا طَالِبُ، مَاذَا مَعَكَ الْيَوْمَ؟',
        responseAr: 'مَعِي قَلَمٌ وَكِتَابٌ وَدَفْتَرٌ يَا أُسْتَاذَةُ.',
        transliteration: 'Marḥaban yā ṭālib, mādhā maʿaka l-yawm? — Maʿī qalamun wa kitābun wa daftar.',
        meaningEn: 'Hello student, what do you have today? — I have a pen, a book, and a notebook.',
      },
    ],
    introLetters: [
      { glyph: 'ف', nameAr: 'فَاء', speak: 'فَ' },
      { glyph: 'ق', nameAr: 'قَاف', speak: 'قَ' },
      { glyph: 'ك', nameAr: 'كَاف', speak: 'كَ' },
      { glyph: 'ل', nameAr: 'لَام', speak: 'لَ' },
    ],
    letterForms: [
      { letter: 'ف', nameAr: 'فَاء', alone: 'ف', initial: 'فـ', middle: 'ـفـ', end: 'ـف', together: 'ففف' },
      { letter: 'ق', nameAr: 'قَاف', alone: 'ق', initial: 'قـ', middle: 'ـقـ', end: 'ـق', together: 'ققق' },
      { letter: 'ك', nameAr: 'كَاف', alone: 'ك', initial: 'كـ', middle: 'ـكـ', end: 'ـك', together: 'ككك' },
      { letter: 'ل', nameAr: 'لَام', alone: 'ل', initial: 'لـ', middle: 'ـلـ', end: 'ـل', together: 'للل' },
    ],
    letterFormsCorrectionNoteAr:
      'تم تنظيف تكرار صف حرف «ف» الذي ظهر في نهاية جدول النسخة الورقية (ص ٢٦) لعرض الحروف الأربعة فقط بوضوح.',
    letterFormsCorrectionNoteEn:
      'Removed the duplicate ف row from the printed PDF table (p. 26) so all four letters appear cleanly.',
    vowelMatrix: [
      {
        letter: 'ف',
        cells: [
          { text: 'فَ', speak: 'فَ', labelEn: 'fa' },
          { text: 'فِ', speak: 'فِ', labelEn: 'fi' },
          { text: 'فُ', speak: 'فُ', labelEn: 'fu' },
          { text: 'فَفْ', speak: 'فَفْ', labelEn: 'faf' },
        ],
      },
      {
        letter: 'ق',
        cells: [
          { text: 'قَ', speak: 'قَ', labelEn: 'qa' },
          { text: 'قِ', speak: 'قِ', labelEn: 'qi' },
          { text: 'قُ', speak: 'قُ', labelEn: 'qu' },
          { text: 'قَقْ', speak: 'قَقْ', labelEn: 'qaq' },
        ],
      },
      {
        letter: 'ك',
        cells: [
          { text: 'كَ', speak: 'كَ', labelEn: 'ka' },
          { text: 'كِ', speak: 'كِ', labelEn: 'ki' },
          { text: 'كُ', speak: 'كُ', labelEn: 'ku' },
          { text: 'كَكْ', speak: 'كَكْ', labelEn: 'kak' },
        ],
      },
      {
        letter: 'ل',
        cells: [
          { text: 'لَ', speak: 'لَ', labelEn: 'la' },
          { text: 'لِ', speak: 'لِ', labelEn: 'li' },
          { text: 'لُ', speak: 'لُ', labelEn: 'lu' },
          { text: 'لَلْ', speak: 'لَلْ', labelEn: 'lal' },
        ],
      },
    ],
    blendingWords: [
      {
        id: 'bw_g5_qalam',
        parts: ['قَ', 'لَ', 'م'],
        result: 'قَلَم',
        plainResult: 'قلم',
        transliteration: 'Qalam',
        meaningAr: 'قَلَم',
        meaningEn: 'Pen',
        image: yemenPenImg,
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_g5_kitab',
        parts: ['كِ', 'ت', 'ا', 'ب'],
        result: 'كِتَاب',
        plainResult: 'كتاب',
        transliteration: 'Kitāb',
        meaningAr: 'كِتَاب (على مَرْفَع خشبي)',
        meaningEn: 'Book (on carved stand)',
        image: yemenBookImg,
        accentHex: '#C85337',
      },
      {
        id: 'bw_g5_daftar',
        parts: ['دَ', 'فْ', 'تَ', 'ر'],
        result: 'دَفْتَر',
        plainResult: 'دفتر',
        transliteration: 'Daftar',
        meaningAr: 'دَفْتَر',
        meaningEn: 'Notebook',
        image: yemenNotebookImg,
        accentHex: '#D9A81F',
      },
      {
        id: 'bw_g5_kalb',
        parts: ['كَ', 'لْ', 'ب'],
        result: 'كَلْب',
        plainResult: 'كلب',
        transliteration: 'Kalb',
        meaningAr: 'كَلْب (قرى حراز)',
        meaningEn: 'Dog (Haraz village)',
        image: yemenDogImg,
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g5_shabaka',
        parts: ['شَ', 'بَ', 'كَ', 'ة'],
        result: 'شَبَكَة',
        plainResult: 'شبكة',
        transliteration: 'Shabakah',
        meaningAr: 'شَبَكَة صَيْد (الساحل اليمني)',
        meaningEn: 'Fishing net (Yemeni coast)',
        image: yemenNetImg,
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_g5_sarir',
        parts: ['سَ', 'ر', 'ي', 'ر'],
        result: 'سَرِير',
        plainResult: 'سرير',
        transliteration: 'Sarīr',
        meaningAr: 'سَرِير صَنْعَانِي',
        meaningEn: 'Bed (Sana’a room)',
        image: yemenBedImg,
        accentHex: '#C85337',
      },
    ],
    wordBuildExercises: [
      {
        id: 'wb_g5_kitab',
        parts: ['كِ', 'ت', 'ا', 'ب'],
        answer: 'كِتَاب',
        acceptedAnswers: ['كتاب', 'كِتَاب', 'كِتَابٌ'],
        transliteration: 'Kitāb',
        meaningAr: 'كِتَاب',
        meaningEn: 'Book',
        image: yemenBookImg,
        hintAr: 'تتصل الكاف بالتاء والألف، ولا تتصل الألف بالباء: كِتَا ب.',
        hintEn: 'ك connects to ت and ا; ا stays separate from ب.',
      },
      {
        id: 'wb_g5_daftar',
        parts: ['دَ', 'فْ', 'تَ', 'ر'],
        answer: 'دَفْتَر',
        acceptedAnswers: ['دفتر', 'دَفْتَر', 'دَفْتَرٌ'],
        transliteration: 'Daftar',
        meaningAr: 'دَفْتَر',
        meaningEn: 'Notebook',
        image: yemenNotebookImg,
        hintAr: 'الدال لا تتصل بما بعدها، وتتصل الفاء بالتاء والراء: دَ فْتَر.',
        hintEn: 'د stays separate; ف connects to ت and ر: دَفْتَر.',
      },
      {
        id: 'wb_g5_kalb',
        parts: ['كَ', 'لْ', 'ب'],
        answer: 'كَلْب',
        acceptedAnswers: ['كلب', 'كَلْب', 'كَلْبٌ'],
        transliteration: 'Kalb',
        meaningAr: 'كَلْب',
        meaningEn: 'Dog',
        image: yemenDogImg,
        hintAr: 'جميع حروف كلمة «كَلْب» تتصل ببعضها: ك + ل + ب.',
        hintEn: 'All three letters connect smoothly: ك + ل + ب.',
      },
      {
        id: 'wb_g5_shabaka',
        parts: ['شَ', 'بَ', 'كَ', 'ة'],
        answer: 'شَبَكَة',
        acceptedAnswers: ['شبكة', 'شبكه', 'شَبَكَة'],
        transliteration: 'Shabakah',
        meaningAr: 'شَبَكَة',
        meaningEn: 'Fishing net',
        image: yemenNetImg,
        hintAr: 'تتصل الشين بالباء والكاف والتاء المربوطة: شَبَكَة.',
        hintEn: 'Connect ش + ب + ك + ة smoothly to form شَبَكَة.',
      },
      {
        id: 'wb_g5_sarir',
        parts: ['سَ', 'ر', 'ي', 'ر'],
        answer: 'سَرِير',
        acceptedAnswers: ['سرير', 'سَرِير', 'سَرِيرٌ'],
        transliteration: 'Sarīr',
        meaningAr: 'سَرِير',
        meaningEn: 'Bed',
        image: yemenBedImg,
        hintAr: 'تتصل السين بالراء، ثم تتصل الياء بالراء الأخيرة: سَرِ ير.',
        hintEn: 'س connects to ر; then ي connects to final ر: سَرِير.',
      },
    ],
    traceLetters: ['ف', 'ق', 'ك', 'ل'],
    copyWords: ['قَلَم', 'كِتَاب', 'دَفْتَر', 'كَلْب', 'شَبَكَة', 'سَرِير'],
  },
  lsn_abc_l1_07: {
    lessonId: 'lsn_abc_l1_07',
    unitLabelAr: 'الوحدة الأولى · الحروف',
    unitLabelEn: 'Unit 1 · Arabic Letters',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 28–31',
    pageRangeEn: 'pp. 28–31',
    greetingImage: yemenG6GreetingsImg,
    dialogues: [
      {
        id: 'g6_dlg_1',
        labelAr: 'المشهد ١ · تحية على عتبة البيت الصنعاني',
        labelEn: 'Scene 1 · Greeting at the Sana’a Doorstep',
        phraseAr: 'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ الْيَوْمَ؟',
        responseAr: 'وَعَلَيْكُمُ السَّلَامُ، طَيِّبٌ بِخَيْرٍ وَالْحَمْدُ لِلَّهِ!',
        transliteration: 'As-salāmu ʿalaykum, kayfa ḥāluka l-yawm? — Ṭayyib bikhayr wal-ḥamdu lillāh!',
        meaningEn: 'Peace be upon you, how are you today? — Well, praise be to God!',
      },
      {
        id: 'g6_dlg_2',
        labelAr: 'المشهد ٢ · ضيافة القهوة في المجلس الصنعاني',
        labelEn: 'Scene 2 · Coffee Hospitality by the Qamariya',
        phraseAr: 'تَفَضَّلِي الْقَهْوَةَ، أَهْلاً وَسَهْلاً بِكِ!',
        responseAr: 'شُكْراً جَزِيلاً، مَجْلِسُكِ جَمِيلٌ جِدّاً.',
        transliteration: 'Tafaḍḍalī l-qahwah, ahlan wa sahlan biki! — Shukran jazīlan, majlisuki jamīlun jiddan.',
        meaningEn: 'Please enjoy the coffee, welcome! — Thank you very much, your sitting room is lovely.',
      },
      {
        id: 'g6_dlg_3',
        labelAr: 'المشهد ٣ · الترحيب في فناء المدرسة',
        labelEn: 'Scene 3 · Student & Teacher in Courtyard',
        phraseAr: 'مَبْرُوكٌ يَا بُنَيَّ، أَتْمَمْتَ جَمِيعَ الْحُرُوفِ الْعَرَبِيَّةِ!',
        responseAr: 'الْحَمْدُ لِلَّهِ يَا أُسْتَاذَةُ، شُكْراً لِمُسَاعَدَتِكِ.',
        transliteration: 'Mabrūk yā bunayya, atmamta jamīʿa l-ḥurūfi l-ʿarabiyyah! — Shukran li-musāʿadatiki.',
        meaningEn: 'Congratulations! You finished all Arabic letters! — Thank you for your help, teacher.',
      },
    ],
    introLetters: [
      { glyph: 'ط', nameAr: 'طَاء', speak: 'طَ' },
      { glyph: 'ظ', nameAr: 'ظَاء', speak: 'ظَ' },
      { glyph: 'ع', nameAr: 'عَيْن', speak: 'عَ' },
      { glyph: 'غ', nameAr: 'غَيْن', speak: 'غَ' },
    ],
    letterForms: [
      { letter: 'ط', nameAr: 'طَاء', alone: 'ط', initial: 'طـ', middle: 'ـطـ', end: 'ـط', together: 'ططط' },
      { letter: 'ظ', nameAr: 'ظَاء', alone: 'ظ', initial: 'ظـ', middle: 'ـظـ', end: 'ـظ', together: 'ظظظ' },
      { letter: 'ع', nameAr: 'عَيْن', alone: 'ع', initial: 'عـ', middle: 'ـعـ', end: 'ـع', together: 'ععع' },
      { letter: 'غ', nameAr: 'غَيْن', alone: 'غ', initial: 'غـ', middle: 'ـغـ', end: 'ـغ', together: 'غغغ' },
    ],
    letterFormsCorrectionNoteAr:
      'تم تنظيف تكرار صف حرف «ط» الذي ظهر في نهاية جدول النسخة الورقية (ص ٣٠) لعرض الحروف الأربعة فقط بوضوح.',
    letterFormsCorrectionNoteEn:
      'Removed the duplicate ط row from the printed PDF table (p. 30) so all four letters appear cleanly.',
    vowelMatrix: [
      {
        letter: 'ط',
        cells: [
          { text: 'طَ', speak: 'طَ', labelEn: 'ṭa' },
          { text: 'طِ', speak: 'طِ', labelEn: 'ṭi' },
          { text: 'طُ', speak: 'طُ', labelEn: 'ṭu' },
          { text: 'طَطْ', speak: 'طَطْ', labelEn: 'ṭaṭ' },
        ],
      },
      {
        letter: 'ظ',
        cells: [
          { text: 'ظَ', speak: 'ظَ', labelEn: 'ẓa' },
          { text: 'ظِ', speak: 'ظِ', labelEn: 'ẓi' },
          { text: 'ظُ', speak: 'ظُ', labelEn: 'ẓu' },
          { text: 'ظَظْ', speak: 'ظَظْ', labelEn: 'ẓaẓ' },
        ],
      },
      {
        letter: 'ع',
        cells: [
          { text: 'عَ', speak: 'عَ', labelEn: 'ʿa' },
          { text: 'عِ', speak: 'عِ', labelEn: 'ʿi' },
          { text: 'عُ', speak: 'عُ', labelEn: 'ʿu' },
          { text: 'عَعْ', speak: 'عَعْ', labelEn: 'ʿaʿ' },
        ],
      },
      {
        letter: 'غ',
        cells: [
          { text: 'غَ', speak: 'غَ', labelEn: 'gha' },
          { text: 'غِ', speak: 'غِ', labelEn: 'ghi' },
          { text: 'غُ', speak: 'غُ', labelEn: 'ghu' },
          { text: 'غَغْ', speak: 'غَغْ', labelEn: 'ghagh' },
        ],
      },
    ],
    blendingWords: [
      {
        id: 'bw_g6_mudir',
        parts: ['مُ', 'دِ', 'ي', 'ر'],
        result: 'مُدِير',
        plainResult: 'مدير',
        transliteration: 'Mudīr',
        meaningAr: 'مُدِير (المكتب الصنعاني)',
        meaningEn: 'Director / Principal',
        image: yemenDirectorImg,
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g6_zarf',
        parts: ['ظَ', 'رْ', 'ف'],
        result: 'ظَرْف',
        plainResult: 'ظرف',
        transliteration: 'Ẓarf',
        meaningAr: 'ظَرْف رِسَالَة',
        meaningEn: 'Envelope',
        image: yemenEnvelopeImg,
        accentHex: '#C85337',
      },
      {
        id: 'bw_g6_ghurab',
        parts: ['غُ', 'ر', 'ا', 'ب'],
        result: 'غُرَاب',
        plainResult: 'غراب',
        transliteration: 'Ghurāb',
        meaningAr: 'غُرَاب (أسطح صنعاء القديمة)',
        meaningEn: 'Crow (Old Sana’a rooftops)',
        image: yemenCrowImg,
        accentHex: '#2A9D8F',
      },
      {
        id: 'bw_g6_tawila',
        parts: ['ط', 'ا', 'وِ', 'ل', 'ة'],
        result: 'طَاوِلَة',
        plainResult: 'طاولة',
        transliteration: 'Ṭāwilah',
        meaningAr: 'طَاوِلَة خَشَبِيَّة مَنْقُوشَة',
        meaningEn: 'Carved wooden table',
        image: yemenTableImg,
        accentHex: '#D9A81F',
      },
      {
        id: 'bw_g6_ayn',
        parts: ['عَ', 'يْ', 'ن'],
        result: 'عَيْن',
        plainResult: 'عين',
        transliteration: 'ʿAyn',
        meaningAr: 'عَيْن',
        meaningEn: 'Eye',
        glyph: 'eye',
        accentHex: '#2F5D46',
      },
      {
        id: 'bw_g6_samak',
        parts: ['سَ', 'مَ', 'ك'],
        result: 'سَمَك',
        plainResult: 'سمك',
        transliteration: 'Samak',
        meaningAr: 'سَمَك (البحر الأحمر اليمني)',
        meaningEn: 'Fish (Yemeni Red Sea)',
        image: yemenFishImg,
        accentHex: '#2A9D8F',
      },
    ],
    wordBuildExercises: [
      {
        id: 'wb_g6_zarf',
        parts: ['ظَ', 'رْ', 'ف'],
        answer: 'ظَرْف',
        acceptedAnswers: ['ظرف', 'ظَرْف', 'ظَرْفٌ'],
        transliteration: 'Ẓarf',
        meaningAr: 'ظَرْف',
        meaningEn: 'Envelope',
        image: yemenEnvelopeImg,
        hintAr: 'تتصل الظاء بالراء، وتبقى الفاء منفصلة: ظَرْ ف.',
        hintEn: 'ظ connects to ر; ر does not connect forward to ف.',
      },
      {
        id: 'wb_g6_ghurab',
        parts: ['غُ', 'ر', 'ا', 'ب'],
        answer: 'غُرَاب',
        acceptedAnswers: ['غراب', 'غُرَاب', 'غُرَابٌ'],
        transliteration: 'Ghurāb',
        meaningAr: 'غُرَاب',
        meaningEn: 'Crow',
        image: yemenCrowImg,
        hintAr: 'تتصل الغين بالراء، ثم تبقى الألف والباء منفصلتين: غُرَ ا ب.',
        hintEn: 'غ connects to ر; ا and ب stay separate.',
      },
      {
        id: 'wb_g6_tawila',
        parts: ['ط', 'ا', 'وِ', 'ل', 'ة'],
        answer: 'طَاوِلَة',
        acceptedAnswers: ['طاولة', 'طاوله', 'طَاوِلَة'],
        transliteration: 'Ṭāwilah',
        meaningAr: 'طَاوِلَة',
        meaningEn: 'Table',
        image: yemenTableImg,
        hintAr: 'الطاء تتصل بالألف، والواو منفصلة، واللام تتصل بالتاء المربوطة: طَا وِ لَة.',
        hintEn: 'ط connects to ا; و stays separate; ل connects to ة.',
      },
      {
        id: 'wb_g6_ayn',
        parts: ['عَ', 'يْ', 'ن'],
        answer: 'عَيْن',
        acceptedAnswers: ['عين', 'عَيْن', 'عَيْنٌ'],
        transliteration: 'ʿAyn',
        meaningAr: 'عَيْن',
        meaningEn: 'Eye',
        glyph: 'eye',
        hintAr: 'تتصل جميع الحروف معاً: ع + ي + ن = عَيْن.',
        hintEn: 'All three letters connect smoothly: ع + ي + ن.',
      },
      {
        id: 'wb_g6_samak',
        parts: ['سَ', 'مَ', 'ك'],
        answer: 'سَمَك',
        acceptedAnswers: ['سمك', 'سَمَك', 'سَمَكٌ'],
        transliteration: 'Samak',
        meaningAr: 'سَمَك',
        meaningEn: 'Fish',
        image: yemenFishImg,
        hintAr: 'تتصل السين بالميم ثم الكاف: سَمَك.',
        hintEn: 'All three letters connect smoothly: س + م + ك.',
      },
    ],
    traceLetters: ['ط', 'ظ', 'ع', 'غ'],
    copyWords: ['مُدِير', 'ظَرْف', 'غُرَاب', 'طَاوِلَة', 'عَيْن', 'سَمَك'],
  },
  lsn_abc_l1_08: {
    lessonId: 'lsn_abc_l1_08',
    unitLabelAr: 'الوحدة الأولى · الحركات',
    unitLabelEn: 'Unit 1 · Arabic Vowels',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 32–35',
    pageRangeEn: 'pp. 32–35',
    greetingImage: yemenVowBannerImg,
    dialogues: [],
    alphabetOverview: [
      { glyph: 'أ', speak: 'أَ' }, { glyph: 'ا', speak: 'آ' }, { glyph: 'ب', speak: 'بَ' },
      { glyph: 'ت', speak: 'تَ' }, { glyph: 'ث', speak: 'ثَ' }, { glyph: 'ج', speak: 'جَ' },
      { glyph: 'ح', speak: 'حَ' }, { glyph: 'خ', speak: 'خَ' }, { glyph: 'د', speak: 'دَ' },
      { glyph: 'ذ', speak: 'ذَ' }, { glyph: 'ر', speak: 'رَ' }, { glyph: 'ز', speak: 'زَ' },
      { glyph: 'س', speak: 'سَ' }, { glyph: 'ش', speak: 'شَ' }, { glyph: 'ص', speak: 'صَ' },
      { glyph: 'ض', speak: 'ضَ' }, { glyph: 'ط', speak: 'طَ' }, { glyph: 'ظ', speak: 'ظَ' },
      { glyph: 'ع', speak: 'عَ' }, { glyph: 'غ', speak: 'غَ' }, { glyph: 'ف', speak: 'فَ' },
      { glyph: 'ق', speak: 'قَ' }, { glyph: 'ك', speak: 'كَ' }, { glyph: 'ل', speak: 'لَ' },
      { glyph: 'م', speak: 'مَ' }, { glyph: 'ن', speak: 'نَ' }, { glyph: 'ه', speak: 'هَ' },
      { glyph: 'و', speak: 'وَ' }, { glyph: 'ي', speak: 'يَ' },
    ],
    shortVowelsGuide: [
      { id: 'sv_fatha', mark: 'ـَ', nameAr: 'فَتْحَة', nameEn: 'Fatha (short a)', example: 'بَ', speak: 'بَ', soundHint: 'ba', accentHex: '#C85337' },
      { id: 'sv_kasra', mark: 'ـِ', nameAr: 'كَسْرَة', nameEn: 'Kasra (short i)', example: 'بِ', speak: 'بِ', soundHint: 'bi', accentHex: '#2A9D8F' },
      { id: 'sv_damma', mark: 'ـُ', nameAr: 'ضَمَّة', nameEn: 'Damma (short u)', example: 'بُ', speak: 'بُ', soundHint: 'bu', accentHex: '#D9A81F' },
      { id: 'sv_sukoon', mark: 'ـْ', nameAr: 'سُكُون', nameEn: 'Sukoon (stop)', example: 'بْ', speak: 'بَبْ', soundHint: 'b / ab', accentHex: '#2F5D46' },
    ],
    introLetters: [],
    letterForms: [],
    vowelMatrix: [
      { letter: 'أ', cells: [{ text: 'أَ', speak: 'أَ', labelEn: 'a' }, { text: 'إِ', speak: 'إِ', labelEn: 'i' }, { text: 'أُ', speak: 'أُ', labelEn: 'u' }, { text: 'أْ', speak: 'أَأْ', labelEn: 'a’' }] },
      { letter: 'ب', cells: [{ text: 'بَ', speak: 'بَ', labelEn: 'ba' }, { text: 'بِ', speak: 'بِ', labelEn: 'bi' }, { text: 'بُ', speak: 'بُ', labelEn: 'bu' }, { text: 'بْ', speak: 'بَبْ', labelEn: 'bab' }] },
      { letter: 'ت', cells: [{ text: 'تَ', speak: 'تَ', labelEn: 'ta' }, { text: 'تِ', speak: 'تِ', labelEn: 'ti' }, { text: 'تُ', speak: 'تُ', labelEn: 'tu' }, { text: 'تْ', speak: 'تَتْ', labelEn: 'tat' }] },
      { letter: 'ث', cells: [{ text: 'ثَ', speak: 'ثَ', labelEn: 'tha' }, { text: 'ثِ', speak: 'ثِ', labelEn: 'thi' }, { text: 'ثُ', speak: 'ثُ', labelEn: 'thu' }, { text: 'ثْ', speak: 'ثَثْ', labelEn: 'thath' }] },
      { letter: 'ج', cells: [{ text: 'جَ', speak: 'جَ', labelEn: 'ja' }, { text: 'جِ', speak: 'جِ', labelEn: 'ji' }, { text: 'جُ', speak: 'جُ', labelEn: 'ju' }, { text: 'جْ', speak: 'جَجْ', labelEn: 'jaj' }] },
      { letter: 'ح', cells: [{ text: 'حَ', speak: 'حَ', labelEn: 'ḥa' }, { text: 'حِ', speak: 'حِ', labelEn: 'ḥi' }, { text: 'حُ', speak: 'حُ', labelEn: 'ḥu' }, { text: 'حْ', speak: 'حَحْ', labelEn: 'ḥaḥ' }] },
      { letter: 'خ', cells: [{ text: 'خَ', speak: 'خَ', labelEn: 'kha' }, { text: 'خِ', speak: 'خِ', labelEn: 'khi' }, { text: 'خُ', speak: 'خُ', labelEn: 'khu' }, { text: 'خْ', speak: 'خَخْ', labelEn: 'khakh' }] },
      { letter: 'د', cells: [{ text: 'دَ', speak: 'دَ', labelEn: 'da' }, { text: 'دِ', speak: 'دِ', labelEn: 'di' }, { text: 'دُ', speak: 'دُ', labelEn: 'du' }, { text: 'دْ', speak: 'دَدْ', labelEn: 'dad' }] },
      { letter: 'ذ', cells: [{ text: 'ذَ', speak: 'ذَ', labelEn: 'dha' }, { text: 'ذِ', speak: 'ذِ', labelEn: 'dhi' }, { text: 'ذُ', speak: 'ذُ', labelEn: 'dhu' }, { text: 'ذْ', speak: 'ذَذْ', labelEn: 'dhadh' }] },
      { letter: 'ر', cells: [{ text: 'رَ', speak: 'رَ', labelEn: 'ra' }, { text: 'رِ', speak: 'رِ', labelEn: 'ri' }, { text: 'رُ', speak: 'رُ', labelEn: 'ru' }, { text: 'رْ', speak: 'رَرْ', labelEn: 'rar' }] },
      { letter: 'ز', cells: [{ text: 'زَ', speak: 'زَ', labelEn: 'za' }, { text: 'زِ', speak: 'زِ', labelEn: 'zi' }, { text: 'زُ', speak: 'زُ', labelEn: 'zu' }, { text: 'زْ', speak: 'زَزْ', labelEn: 'zaz' }] },
      { letter: 'س', cells: [{ text: 'سَ', speak: 'سَ', labelEn: 'sa' }, { text: 'سِ', speak: 'سِ', labelEn: 'si' }, { text: 'سُ', speak: 'سُ', labelEn: 'su' }, { text: 'سْ', speak: 'سَسْ', labelEn: 'sas' }] },
      { letter: 'ش', cells: [{ text: 'شَ', speak: 'شَ', labelEn: 'sha' }, { text: 'شِ', speak: 'شِ', labelEn: 'shi' }, { text: 'شُ', speak: 'شُ', labelEn: 'shu' }, { text: 'شْ', speak: 'شَشْ', labelEn: 'shash' }] },
      { letter: 'ص', cells: [{ text: 'صَ', speak: 'صَ', labelEn: 'ṣa' }, { text: 'صِ', speak: 'صِ', labelEn: 'ṣi' }, { text: 'صُ', speak: 'صُ', labelEn: 'ṣu' }, { text: 'صْ', speak: 'صَصْ', labelEn: 'ṣaṣ' }] },
      { letter: 'ض', cells: [{ text: 'ضَ', speak: 'ضَ', labelEn: 'ḍa' }, { text: 'ضِ', speak: 'ضِ', labelEn: 'ḍi' }, { text: 'ضُ', speak: 'ضُ', labelEn: 'ḍu' }, { text: 'ضْ', speak: 'ضَضْ', labelEn: 'ḍaḍ' }] },
      { letter: 'ط', cells: [{ text: 'طَ', speak: 'طَ', labelEn: 'ṭa' }, { text: 'طِ', speak: 'طِ', labelEn: 'ṭi' }, { text: 'طُ', speak: 'طُ', labelEn: 'ṭu' }, { text: 'طْ', speak: 'طَطْ', labelEn: 'ṭaṭ' }] },
      { letter: 'ظ', cells: [{ text: 'ظَ', speak: 'ظَ', labelEn: 'ẓa' }, { text: 'ظِ', speak: 'ظِ', labelEn: 'ẓi' }, { text: 'ظُ', speak: 'ظُ', labelEn: 'ẓu' }, { text: 'ظْ', speak: 'ظَظْ', labelEn: 'ẓaẓ' }] },
      { letter: 'ع', cells: [{ text: 'عَ', speak: 'عَ', labelEn: 'ʿa' }, { text: 'عِ', speak: 'عِ', labelEn: 'ʿi' }, { text: 'عُ', speak: 'عُ', labelEn: 'ʿu' }, { text: 'عْ', speak: 'عَعْ', labelEn: 'ʿaʿ' }] },
      { letter: 'غ', cells: [{ text: 'غَ', speak: 'غَ', labelEn: 'gha' }, { text: 'غِ', speak: 'غِ', labelEn: 'ghi' }, { text: 'غُ', speak: 'غُ', labelEn: 'ghu' }, { text: 'غْ', speak: 'غَغْ', labelEn: 'ghagh' }] },
      { letter: 'ف', cells: [{ text: 'فَ', speak: 'فَ', labelEn: 'fa' }, { text: 'فِ', speak: 'فِ', labelEn: 'fi' }, { text: 'فُ', speak: 'فُ', labelEn: 'fu' }, { text: 'فْ', speak: 'فَفْ', labelEn: 'faf' }] },
      { letter: 'ق', cells: [{ text: 'قَ', speak: 'قَ', labelEn: 'qa' }, { text: 'قِ', speak: 'قِ', labelEn: 'qi' }, { text: 'قُ', speak: 'قُ', labelEn: 'qu' }, { text: 'قْ', speak: 'قَقْ', labelEn: 'qaq' }] },
      { letter: 'ك', cells: [{ text: 'كَ', speak: 'كَ', labelEn: 'ka' }, { text: 'كِ', speak: 'كِ', labelEn: 'ki' }, { text: 'كُ', speak: 'كُ', labelEn: 'ku' }, { text: 'كْ', speak: 'كَكْ', labelEn: 'kak' }] },
      { letter: 'ل', cells: [{ text: 'لَ', speak: 'لَ', labelEn: 'la' }, { text: 'لِ', speak: 'لِ', labelEn: 'li' }, { text: 'لُ', speak: 'لُ', labelEn: 'lu' }, { text: 'لْ', speak: 'لَلْ', labelEn: 'lal' }] },
      { letter: 'م', cells: [{ text: 'مَ', speak: 'مَ', labelEn: 'ma' }, { text: 'مِ', speak: 'مِ', labelEn: 'mi' }, { text: 'مُ', speak: 'مُ', labelEn: 'mu' }, { text: 'مْ', speak: 'مَمْ', labelEn: 'mam' }] },
      { letter: 'ن', cells: [{ text: 'نَ', speak: 'نَ', labelEn: 'na' }, { text: 'نِ', speak: 'نِ', labelEn: 'ni' }, { text: 'نُ', speak: 'نُ', labelEn: 'nu' }, { text: 'نْ', speak: 'نَنْ', labelEn: 'nan' }] },
      { letter: 'ه', cells: [{ text: 'هَ', speak: 'هَ', labelEn: 'ha' }, { text: 'هِ', speak: 'هِ', labelEn: 'hi' }, { text: 'هُ', speak: 'هُ', labelEn: 'hu' }, { text: 'هْ', speak: 'هَهْ', labelEn: 'hah' }] },
      { letter: 'و', cells: [{ text: 'وَ', speak: 'وَ', labelEn: 'wa' }, { text: 'وِ', speak: 'وِ', labelEn: 'wi' }, { text: 'وُ', speak: 'وُ', labelEn: 'wu' }, { text: 'وْ', speak: 'وَوْ', labelEn: 'waw' }] },
      { letter: 'ي', cells: [{ text: 'يَ', speak: 'يَ', labelEn: 'ya' }, { text: 'يِ', speak: 'يِ', labelEn: 'yi' }, { text: 'يُ', speak: 'يُ', labelEn: 'yu' }, { text: 'يْ', speak: 'يَيْ', labelEn: 'yay' }] },
    ],
    blendingWords: [],
    wordBuildExercises: [],
    vowelDrills: [
      // Damma (ـُ) — Activities 4–5 (pp. 33–34)
      { id: 'vd_umm', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'أم', promptLabelAr: 'ضع الضمّة على الحرف الأول', correct: 'أُمّ', options: ['أَمّ', 'إِمّ', 'أُمّ'], meaningAr: 'أُمّ', meaningEn: 'Mother', image: yemenMotherImg },
      { id: 'vd_ukht', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'أخت', promptLabelAr: 'ضع الضمّة على الحرف الأول', correct: 'أُخْت', options: ['أَخْت', 'إِخْت', 'أُخْت'], meaningAr: 'أُخْت', meaningEn: 'Sister', image: yemenSisterImg },
      { id: 'vd_udhun', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'أذن', promptLabelAr: 'ضع الضمّة المناسبة', correct: 'أُذُن', options: ['أَذَن', 'أُذُن', 'إِذِن'], meaningAr: 'أُذُن', meaningEn: 'Ear', glyph: 'ear' },
      { id: 'vd_burtuqal', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'برتقال', promptLabelAr: 'اختر الضبط الصحيح', correct: 'بُرْتُقَال', options: ['بَرْتُقَال', 'بِرْتُقَال', 'بُرْتُقَال'], meaningAr: 'بُرْتُقَال يَمَنِي', meaningEn: 'Yemeni Oranges', image: yemenOrangesImg },
      { id: 'vd_aruz', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'أَرز', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'أُرُز', options: ['أَرز', 'إِرِز', 'أُرُز'], meaningAr: 'أُرُز', meaningEn: 'Rice', image: wordRiceImg },
      { id: 'vd_qufl', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'قَفْل', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'قُفْل', options: ['قَفْل', 'قِفْل', 'قُفْل'], meaningAr: 'قُفْل', meaningEn: 'Lock', glyph: 'lock' },
      { id: 'vd_ghurfa', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'غَرَفَة', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'غُرْفَة', options: ['غَرَفَة', 'غُرْفَة', 'غِرْفَة'], meaningAr: 'غُرْفَة (مَفْرَج صنعاني)', meaningEn: 'Room (Sana’a Mafraj)', image: yemenRoomImg },
      { id: 'vd_kura', group: 'damma', groupTitleAr: 'تمارين الضمّة (ـُ) وتصحيحها', groupTitleEn: 'Damma (ـُ) Placement & Correction', prompt: 'كَرَة', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'كُرَة', options: ['كَرَة', 'كِرَة', 'كُرَة'], meaningAr: 'كُرَة', meaningEn: 'Ball', glyph: 'ball' },
      // Kasra (ـِ) — Activities 6–7 (p. 34)
      { id: 'vk_bint', group: 'kasra', groupTitleAr: 'تمارين الكسرة (ـِ) وتصحيحها', groupTitleEn: 'Kasra (ـِ) Placement & Correction', prompt: 'بنت', promptLabelAr: 'ضع الكسرة المناسبة', correct: 'بِنْت', options: ['بَنْت', 'بِنْت', 'بُنْت'], meaningAr: 'بِنْت يَمَنِيَّة', meaningEn: 'Yemeni Girl', image: wordGirlImg },
      { id: 'vk_kitab', group: 'kasra', groupTitleAr: 'تمارين الكسرة (ـِ) وتصحيحها', groupTitleEn: 'Kasra (ـِ) Placement & Correction', prompt: 'كتاب', promptLabelAr: 'ضع الكسرة المناسبة', correct: 'كِتَاب', options: ['كَتَاب', 'كِتَاب', 'كُتَاب'], meaningAr: 'كِتَاب', meaningEn: 'Book', image: yemenBookImg },
      { id: 'vk_rijl', group: 'kasra', groupTitleAr: 'تمارين الكسرة (ـِ) وتصحيحها', groupTitleEn: 'Kasra (ـِ) Placement & Correction', prompt: 'رجل', promptLabelAr: 'ضع الكسرة المناسبة', correct: 'رِجْل', options: ['رَجْل', 'رِجْل', 'رُجْل'], meaningAr: 'رِجْل (قَدَم)', meaningEn: 'Leg / Foot', glyph: 'foot' },
      { id: 'vk_tifl', group: 'kasra', groupTitleAr: 'تمارين الكسرة (ـِ) وتصحيحها', groupTitleEn: 'Kasra (ـِ) Placement & Correction', prompt: 'طفل', promptLabelAr: 'ضع الكسرة المناسبة', correct: 'طِفْل', options: ['طَفْل', 'طِفْل', 'طُفْل'], meaningAr: 'طِفْل يَمَنِي', meaningEn: 'Yemeni Child', image: yemenChildImg },
      { id: 'vk_qitar', group: 'kasra', groupTitleAr: 'تمارين الكسرة (ـِ) وتصحيحها', groupTitleEn: 'Kasra (ـِ) Placement & Correction', prompt: 'قَطَار', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'قِطَار', options: ['قَطَار', 'قِطَار', 'قُطَار'], meaningAr: 'قِطَار', meaningEn: 'Train', glyph: 'train' },
      { id: 'vk_jambiya', group: 'kasra', groupTitleAr: 'تمارين الكسرة (ـِ) وتصحيحها', groupTitleEn: 'Kasra (ـِ) Placement & Correction', prompt: 'جِنْبِيَّة', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'جَنْبِيَّة', options: ['جِنْبِيَّة', 'جَنْبِيَّة', 'جُنْبِيَّة'], meaningAr: 'جَنْبِيَّة يَمَنِيَّة', meaningEn: 'Yemeni Jambiya', image: yemenJambiyaImg },
      { id: 'vk_riyal', group: 'kasra', groupTitleAr: 'تمارين الكسرة (ـِ) وتصحيحها', groupTitleEn: 'Kasra (ـِ) Placement & Correction', prompt: 'ريال', promptLabelAr: 'ضع الكسرة المناسبة', correct: 'رِيَال', options: ['رَيَال', 'رِيَال', 'رُيَال'], meaningAr: 'رِيَال يَمَنِي', meaningEn: 'Yemeni Riyal', image: yemenRiyalImg },
      // Fatha (ـَ) — Activities 8–9 (p. 35)
      { id: 'vf_jawaz', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'جواز', promptLabelAr: 'ضع الفتحة المناسبة', correct: 'جَوَاز', options: ['جَوَاز', 'جِوَاز', 'جُوَاز'], meaningAr: 'جَوَاز سَفَر', meaningEn: 'Passport', glyph: 'passport' },
      { id: 'vf_fasl', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'فصل', promptLabelAr: 'ضع الفتحة المناسبة', correct: 'فَصْل', options: ['فَصْل', 'فِصْل', 'فُصْل'], meaningAr: 'فَصْل دِرَاسِي', meaningEn: 'Classroom', glyph: 'classroom' },
      { id: 'vf_madrasa', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'مدرسة', promptLabelAr: 'ضع الفتحة المناسبة', correct: 'مَدْرَسَة', options: ['مَدْرَسَة', 'مِدْرَسَة', 'مُدْرَسَة'], meaningAr: 'مَدْرَسَة صَنْعَانِيَّة', meaningEn: 'Yemeni School', image: yemenSchoolImg },
      { id: 'vf_matar', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'مطار', promptLabelAr: 'ضع الفتحة المناسبة', correct: 'مَطَار', options: ['مَطَار', 'مِطَار', 'مُطَار'], meaningAr: 'مَطَار', meaningEn: 'Airport', glyph: 'airport' },
      { id: 'vf_qalam', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'قُلْم', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'قَلَم', options: ['قُلْم', 'قِلَم', 'قَلَم'], meaningAr: 'قَلَم', meaningEn: 'Pen', image: yemenPenImg },
      { id: 'vf_daftar', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'دِفْتَر', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'دَفْتَر', options: ['دِفْتَر', 'دُفْتَر', 'دَفْتَر'], meaningAr: 'دَفْتَر', meaningEn: 'Notebook', image: yemenNotebookImg },
      { id: 'vf_maktaba', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'مُكْتَبَة', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'مَكْتَبَة', options: ['مُكْتَبَة', 'مِكْتَبَة', 'مَكْتَبَة'], meaningAr: 'مَكْتَبَة', meaningEn: 'Library', glyph: 'library' },
      { id: 'vf_haqiba', group: 'fatha', groupTitleAr: 'تمارين الفتحة (ـَ) وتصحيحها', groupTitleEn: 'Fatha (ـَ) Placement & Correction', prompt: 'حِقِيبَة', promptLabelAr: 'صحّح الحركة الخاطئة', correct: 'حَقِيبَة', options: ['حِقِيبَة', 'حُقِيبَة', 'حَقِيبَة'], meaningAr: 'حَقِيبَة', meaningEn: 'Backpack / Bag', glyph: 'bag' },
    ],
    traceLetters: ['بَ', 'بِ', 'بُ', 'بْ'],
    copyWords: ['أُمّ', 'أُخْت', 'بُرْتُقَال', 'غُرْفَة', 'طِفْل', 'رِيَال', 'مَدْرَسَة', 'قَلَم', 'دَفْتَر', 'حَقِيبَة'],
  },
  lsn_abc_l1_09: {
    lessonId: 'lsn_abc_l1_09',
    unitLabelAr: 'الوحدة الأولى · الحركات الطويلة',
    unitLabelEn: 'Unit 1 · Long Vowels (Madd)',
    bookNameAr: 'كتاب «السلام عليكم»',
    bookNameEn: 'As-Salamu Alaykum Book',
    pageRangeAr: 'ص 36–37',
    pageRangeEn: 'pp. 36–37',
    greetingImage: yemenLongVowBannerImg,
    bannerTitleAr: 'الحركات الطويلة: المد بالألف والواو والياء',
    bannerTitleEn: 'Long Vowels: Alif, Waw & Ya (Madd)',
    bannerMetaAr: 'ص 36–37 · نشاط 10–13',
    bannerMetaEn: 'pp. 36–37 · Activities 10–13',
    dialogues: [],
    introLetters: [],
    letterForms: [],
    longVowelsGuide: [
      { id: 'lv_bab', syllable: 'بَا', word: 'بَاب', speak: 'بَا، بَاب', vowelType: 'alif', meaningAr: 'بَاب (باب صنعاني منقوش)', meaningEn: 'Door (Carved Sana’a door)', image: wordDoorImg, accentHex: '#C85337' },
      { id: 'lv_sura', syllable: 'صُو', word: 'صُورَة', speak: 'صُو، صُورَة', vowelType: 'waw', meaningAr: 'صُورَة (صُحِّحَت من «بو»)', meaningEn: 'Picture / Photo', glyph: 'picture', accentHex: '#D9A81F', noteAr: 'صُو' },
      { id: 'lv_abeer', syllable: 'بِيـ', word: 'عَبِير', speak: 'بِي، عَبِير', vowelType: 'ya', meaningAr: 'عَبِير (رائحة طيبة)', meaningEn: 'Fragrance / Abeer', glyph: 'perfume', accentHex: '#2A9D8F' },
      { id: 'lv_hakim', syllable: 'حَا', word: 'حَاكِم', speak: 'حَا، حَاكِم', vowelType: 'alif', meaningAr: 'حَاكِم', meaningEn: 'Judge / Ruler', glyph: 'judge', accentHex: '#C85337' },
      { id: 'lv_hoot', syllable: 'حُو', word: 'حُوت', speak: 'حُو، حُوت', vowelType: 'waw', meaningAr: 'حُوت', meaningEn: 'Whale', glyph: 'whale', accentHex: '#D9A81F' },
      { id: 'lv_teen', syllable: 'تِيـ', word: 'تِين', speak: 'تِي، تِين', vowelType: 'ya', meaningAr: 'تِين (تين يمني طازج)', meaningEn: 'Fig (Fresh Yemeni fig)', image: wordFigImg, accentHex: '#2A9D8F' },
    ],
    longVowelsCorrectionNoteAr: 'ملاحظة تصحيحية: ورد في الكتاب المطبوع المقطع «بو» بجوار كلمة «صُورة»، وتم تصحيحه هنا إلى «صُو» ليطابق حرف المد في الكلمة.',
    longVowelsCorrectionNoteEn: 'Correction note: The printed textbook listed “بو” next to “صُورة”; it has been corrected here to “صُو”.',
    vowelMatrixMode: 'long',
    vowelMatrixTitleAr: 'اقرأ: جميع الحروف مع الحركات الطويلة (ـَا / ـُو / ـِي)',
    vowelMatrixTitleEn: 'Read: Complete Alphabet with Long Vowels (ā / ū / ī)',
    vowelMatrixMetaAr: 'اضغط على أي مقطع للاستماع · ص 36 نشاط 11',
    vowelMatrixMetaEn: 'Tap any syllable to listen · p. 36 Activity 11',
    vowelMatrix: [
      { letter: 'أ', cells: [{ text: 'آ', speak: 'آ', labelEn: 'ā' }, { text: 'أُو', speak: 'أُو', labelEn: 'ū' }, { text: 'إِي', speak: 'إِي', labelEn: 'ī' }] },
      { letter: 'ب', cells: [{ text: 'بَا', speak: 'بَا', labelEn: 'bā' }, { text: 'بُو', speak: 'بُو', labelEn: 'bū' }, { text: 'بِي', speak: 'بِي', labelEn: 'bī' }] },
      { letter: 'ت', cells: [{ text: 'تَا', speak: 'تَا', labelEn: 'tā' }, { text: 'تُو', speak: 'تُو', labelEn: 'tū' }, { text: 'تِي', speak: 'تِي', labelEn: 'tī' }] },
      { letter: 'ث', cells: [{ text: 'ثَا', speak: 'ثَا', labelEn: 'thā' }, { text: 'ثُو', speak: 'ثُو', labelEn: 'thū' }, { text: 'ثِي', speak: 'ثِي', labelEn: 'thī' }] },
      { letter: 'ج', cells: [{ text: 'جَا', speak: 'جَا', labelEn: 'jā' }, { text: 'جُو', speak: 'جُو', labelEn: 'jū' }, { text: 'جِي', speak: 'جِي', labelEn: 'jī' }] },
      { letter: 'ح', cells: [{ text: 'حَا', speak: 'حَا', labelEn: 'ḥā' }, { text: 'حُو', speak: 'حُو', labelEn: 'ḥū' }, { text: 'حِي', speak: 'حِي', labelEn: 'ḥī' }] },
      { letter: 'خ', cells: [{ text: 'خَا', speak: 'خَا', labelEn: 'khā' }, { text: 'خُو', speak: 'خُو', labelEn: 'khū' }, { text: 'خِي', speak: 'خِي', labelEn: 'khī' }] },
      { letter: 'د', cells: [{ text: 'دَا', speak: 'دَا', labelEn: 'dā' }, { text: 'دُو', speak: 'دُو', labelEn: 'dū' }, { text: 'دِي', speak: 'دِي', labelEn: 'dī' }] },
      { letter: 'ذ', cells: [{ text: 'ذَا', speak: 'ذَا', labelEn: 'dhā' }, { text: 'ذُو', speak: 'ذُو', labelEn: 'dhū' }, { text: 'ذِي', speak: 'ذِي', labelEn: 'dhī' }] },
      { letter: 'ر', cells: [{ text: 'رَا', speak: 'رَا', labelEn: 'rā' }, { text: 'رُو', speak: 'رُو', labelEn: 'rū' }, { text: 'رِي', speak: 'رِي', labelEn: 'rī' }] },
      { letter: 'ز', cells: [{ text: 'زَا', speak: 'زَا', labelEn: 'zā' }, { text: 'زُو', speak: 'زُو', labelEn: 'zū' }, { text: 'زِي', speak: 'زِي', labelEn: 'zī' }] },
      { letter: 'س', cells: [{ text: 'سَا', speak: 'سَا', labelEn: 'sā' }, { text: 'سُو', speak: 'سُو', labelEn: 'sū' }, { text: 'سِي', speak: 'سِي', labelEn: 'sī' }] },
      { letter: 'ش', cells: [{ text: 'شَا', speak: 'شَا', labelEn: 'shā' }, { text: 'شُو', speak: 'شُو', labelEn: 'shū' }, { text: 'شِي', speak: 'شِي', labelEn: 'shī' }] },
      { letter: 'ص', cells: [{ text: 'صَا', speak: 'صَا', labelEn: 'ṣā' }, { text: 'صُو', speak: 'صُو', labelEn: 'ṣū' }, { text: 'صِي', speak: 'صِي', labelEn: 'ṣī' }] },
      { letter: 'ض', cells: [{ text: 'ضَا', speak: 'ضَا', labelEn: 'ḍā' }, { text: 'ضُو', speak: 'ضُو', labelEn: 'ḍū' }, { text: 'ضِي', speak: 'ضِي', labelEn: 'ḍī' }] },
      { letter: 'ط', cells: [{ text: 'طَا', speak: 'طَا', labelEn: 'ṭā' }, { text: 'طُو', speak: 'طُو', labelEn: 'ṭū' }, { text: 'طِي', speak: 'طِي', labelEn: 'ṭī' }] },
      { letter: 'ظ', cells: [{ text: 'ظَا', speak: 'ظَا', labelEn: 'ẓā' }, { text: 'ظُو', speak: 'ظُو', labelEn: 'ẓū' }, { text: 'ظِي', speak: 'ظِي', labelEn: 'ẓī' }] },
      { letter: 'ع', cells: [{ text: 'عَا', speak: 'عَا', labelEn: 'ʿā' }, { text: 'عُو', speak: 'عُو', labelEn: 'ʿū' }, { text: 'عِي', speak: 'عِي', labelEn: 'ʿī' }] },
      { letter: 'غ', cells: [{ text: 'غَا', speak: 'غَا', labelEn: 'ghā' }, { text: 'غُو', speak: 'غُو', labelEn: 'ghū' }, { text: 'غِي', speak: 'غِي', labelEn: 'ghī' }] },
      { letter: 'ف', cells: [{ text: 'فَا', speak: 'فَا', labelEn: 'fā' }, { text: 'فُو', speak: 'فُو', labelEn: 'fū' }, { text: 'فِي', speak: 'فِي', labelEn: 'fī' }] },
      { letter: 'ق', cells: [{ text: 'قَا', speak: 'قَا', labelEn: 'qā' }, { text: 'قُو', speak: 'قُو', labelEn: 'qū' }, { text: 'قِي', speak: 'قِي', labelEn: 'qī' }] },
      { letter: 'ك', cells: [{ text: 'كَا', speak: 'كَا', labelEn: 'kā' }, { text: 'كُو', speak: 'كُو', labelEn: 'kū' }, { text: 'كِي', speak: 'كِي', labelEn: 'kī' }] },
      { letter: 'ل', cells: [{ text: 'لَا', speak: 'لَا', labelEn: 'lā' }, { text: 'لُو', speak: 'لُو', labelEn: 'lū' }, { text: 'لِي', speak: 'لِي', labelEn: 'lī' }] },
      { letter: 'م', cells: [{ text: 'مَا', speak: 'مَا', labelEn: 'mā' }, { text: 'مُو', speak: 'مُو', labelEn: 'mū' }, { text: 'مِي', speak: 'مِي', labelEn: 'mī' }] },
      { letter: 'ن', cells: [{ text: 'نَا', speak: 'نَا', labelEn: 'nā' }, { text: 'نُو', speak: 'نُو', labelEn: 'nū' }, { text: 'نِي', speak: 'نِي', labelEn: 'nī' }] },
      { letter: 'ه', cells: [{ text: 'هَا', speak: 'هَا', labelEn: 'hā' }, { text: 'هُو', speak: 'هُو', labelEn: 'hū' }, { text: 'هِي', speak: 'هِي', labelEn: 'hī' }] },
      { letter: 'و', cells: [{ text: 'وَا', speak: 'وَا', labelEn: 'wā' }, { text: 'وُو', speak: 'وُو', labelEn: 'wū' }, { text: 'وِي', speak: 'وِي', labelEn: 'wī' }] },
      { letter: 'ي', cells: [{ text: 'يَا', speak: 'يَا', labelEn: 'yā' }, { text: 'يُو', speak: 'يُو', labelEn: 'yū' }, { text: 'يِي', speak: 'يِي', labelEn: 'yī' }] },
    ],
    blendingWords: [],
    wordBuildExercises: [],
    vowelDrills: [
      // Activity 12 (p. 37) — Listen & Fix the Missing Long Vowel (8 words)
      { id: 'lvf_suq', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'سُق', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'سُوق', options: ['سَاق', 'سُوق', 'سِيق'], meaningAr: 'سُوق (سوق الملح بصنعاء القديمة)', meaningEn: 'Souq / Market (Old Sana’a)', image: yemenSouqImg },
      { id: 'lvf_jamia', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'جَمْعة', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'جَامِعَة', options: ['جَامِعَة', 'جُومِعَة', 'جِيمِعَة'], meaningAr: 'جَامِعَة (جامعة يمنية)', meaningEn: 'University', image: yemenUniversityImg },
      { id: 'lvf_jami', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'جَمع', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'جَامِع', options: ['جَامِع', 'جُومِع', 'جَمِيع'], meaningAr: 'جَامِع (مسجد صنعاني)', meaningEn: 'Mosque', image: yemenMosqueImg },
      { id: 'lvf_shari', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'شَرع', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'شَارِع', options: ['شَارِع', 'شُورِع', 'شَرِيع'], meaningAr: 'شَارِع', meaningEn: 'Street', glyph: 'street' },
      { id: 'lvf_sur', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'سُر', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'سُور', options: ['سَار', 'سُور', 'سِير'], meaningAr: 'سُور', meaningEn: 'Wall / Fence', glyph: 'wall' },
      { id: 'lvf_dinar', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'دِنار', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'دِينَار', options: ['دَانَار', 'دُونَار', 'دِينَار'], meaningAr: 'دِينَار', meaningEn: 'Dinar Coin', glyph: 'dinar' },
      { id: 'lvf_haqiba', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'حقِبة', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'حَقِيبَة', options: ['حَقَابَة', 'حَقُوبَة', 'حَقِيبَة'], meaningAr: 'حَقِيبَة', meaningEn: 'Backpack / Bag', glyph: 'bag' },
      { id: 'lvf_tariq', group: 'long_fix', groupTitleAr: 'استمع وصحّح بإضافة حرف المد (ص 37 · نشاط 12)', groupTitleEn: 'Listen & Fix the Missing Long Vowel (p. 37 · Activity 12)', prompt: 'طرِق', promptLabelAr: 'أضف حرف المد الصحيح', correct: 'طَرِيق', options: ['طَرَاق', 'طَرُوق', 'طَرِيق'], meaningAr: 'طَرِيق', meaningEn: 'Road / Path', glyph: 'road' },
      // Activity 13 (p. 37) — Listen & Choose the Correct Word (3 items)
      { id: 'lvp_buyut', group: 'long_pick', groupTitleAr: 'استمع واختر الكلمة الصحيحة (ص 37 · نشاط 13)', groupTitleEn: 'Listen & Choose the Correct Word (p. 37 · Activity 13)', prompt: 'بَيَت – بِيُوت – بُيُوت', promptLabelAr: 'اختر الكتابة الصحيحة', correct: 'بُيُوت', options: ['بَيَت', 'بِيُوت', 'بُيُوت'], meaningAr: 'بُيُوت (بيوت صنعاء القديمة)', meaningEn: 'Houses (Old Sana’a tower houses)', image: yemenHousesImg },
      { id: 'lvp_nafidha', group: 'long_pick', groupTitleAr: 'استمع واختر الكلمة الصحيحة (ص 37 · نشاط 13)', groupTitleEn: 'Listen & Choose the Correct Word (p. 37 · Activity 13)', prompt: 'نَافِذَة – نُافِذَة – نِافِذَة', promptLabelAr: 'اختر الكتابة الصحيحة', correct: 'نَافِذَة', options: ['نَافِذَة', 'نُافِذَة', 'نِافِذَة'], meaningAr: 'نَافِذَة (نافذة قَمَرِيَّة يمنية)', meaningEn: 'Window (Yemeni Qamariya window)', image: yemenQamariyaImg },
      { id: 'lvp_huruf', group: 'long_pick', groupTitleAr: 'استمع واختر الكلمة الصحيحة (ص 37 · نشاط 13)', groupTitleEn: 'Listen & Choose the Correct Word (p. 37 · Activity 13)', prompt: 'حِرُوف – حَروف – حُرُوف', promptLabelAr: 'اختر الكتابة الصحيحة', correct: 'حُرُوف', options: ['حِرُوف', 'حَروف', 'حُرُوف'], meaningAr: 'حُرُوف', meaningEn: 'Letters', glyph: 'letters' },
    ],
    traceLetters: ['بَا', 'بُو', 'بِي'],
    copyWords: ['بَاب', 'صُورَة', 'تِين', 'سُوق', 'جَامِع', 'جَامِعَة', 'شَارِع', 'طَرِيق', 'حَقِيبَة', 'بُيُوت', 'نَافِذَة', 'حُرُوف'],
  },
  lsn_abc_l1_10: {
    lessonId: 'lsn_abc_l1_10',
    unitLabelAr: 'الوحدة الأولى · قصة ختامية',
    unitLabelEn: 'Unit 1 · Closing Story',
    bookNameAr: 'قصة عائلة الحركات',
    bookNameEn: 'Story of the Vowel Family',
    pageRangeAr: 'الدرس الختامي',
    pageRangeEn: 'Final Lesson',
    greetingImage: yemenStoryBannerImg,
    bannerTitleAr: 'قصة الإخوة الأربعة: الفتحة والضمة والكسرة والسكون',
    bannerTitleEn: 'Story of the Four Siblings: Fatha, Damma, Kasra & Sukoon',
    bannerMetaAr: 'ختام الوحدة الأولى · قصة مسموعة تفاعلية',
    bannerMetaEn: 'Unit 1 Finale · Interactive Audio Story',
    dialogues: [],
    introLetters: [],
    letterForms: [],
    vowelMatrix: [],
    blendingWords: [],
    wordBuildExercises: [],
    storyChapters: [
      {
        id: 'st_fatha',
        orderLabelAr: 'الأخت الأولى',
        orderLabelEn: 'First Sister',
        nameAr: 'الفَتْحَة',
        nameEn: 'Fatha (short a)',
        mark: 'ـَ',
        storyAr:
          'الأخت الأولى اسمها الفتحة، ترتدي قبعة فوق رأسها وهي دائمًا مبتسمة، تفتح فمها عند الكلام فتقول: فَ - رَ - حَ.',
        storyEn:
          'The first sister is Fatha. She wears a tilted hat above her head, always smiles, and opens her mouth warmly when speaking: fa - ra - ḥa.',
        speakAr: 'الأخت الأولى اسمها الفتحة، ترتدي قبعة فوق رأسها وهي دائمًا مبتسمة، تفتح فمها عند الكلام فتقول: فَ، رَ، حَ.',
        examples: [
          { text: 'فَ', speak: 'فَ' },
          { text: 'رَ', speak: 'رَ' },
          { text: 'حَ', speak: 'حَ' },
        ],
        image: yemenStoryFathaImg,
        accentHex: '#C85337',
        softBgHex: '#FDEAE4',
      },
      {
        id: 'st_damma',
        orderLabelAr: 'الأخت الثانية',
        orderLabelEn: 'Second Sister',
        nameAr: 'الضَّمَّة',
        nameEn: 'Damma (short u)',
        mark: 'ـُ',
        storyAr:
          'الأخت الثانية اسمها الضمة، حنونة جدًا وتحضن الحروف، فتقول وهي تضمّ شفتيها: نُ - مُ - سُ.',
        storyEn:
          'The second sister is Damma. She is very affectionate and hugs the letters, rounding her lips gently as she says: nu - mu - su.',
        speakAr: 'الأخت الثانية اسمها الضمة، حنونة جدًا وتحضن الحروف، فتقول وهي تضم شفتيها: نُ، مُ، سُ.',
        examples: [
          { text: 'نُ', speak: 'نُ' },
          { text: 'مُ', speak: 'مُ' },
          { text: 'سُ', speak: 'سُ' },
        ],
        image: yemenStoryDammaImg,
        accentHex: '#B68514',
        softBgHex: '#FCF1CC',
      },
      {
        id: 'st_kasra',
        orderLabelAr: 'الأخت الثالثة',
        orderLabelEn: 'Third Sister',
        nameAr: 'الكَسْرَة',
        nameEn: 'Kasra (short i)',
        mark: 'ـِ',
        storyAr:
          'الأخت الثالثة اسمها الكسرة، لطيفة وهادئة وتجلس دائمًا تحت الحروف، وتبتسم بخفة عند النطق فتقول: بِ - تِ - مِ.',
        storyEn:
          'The third sister is Kasra. She is gentle and calm, always sits beneath the letters, and smiles softly when saying: bi - ti - mi.',
        speakAr: 'الأخت الثالثة اسمها الكسرة، لطيفة وهادئة وتجلس دائمًا تحت الحروف، وتبتسم بخفة عند النطق فتقول: بِ، تِ، مِ.',
        examples: [
          { text: 'بِ', speak: 'بِ' },
          { text: 'تِ', speak: 'تِ' },
          { text: 'مِ', speak: 'مِ' },
        ],
        image: yemenStoryKasraImg,
        accentHex: '#2A9D8F',
        softBgHex: '#E3F3F1',
        extraNoteAr: 'أُضيفت بطاقة «الكسرة» لتكتمل عائلة الحركات الأربع مع البطاقات المرفقة.',
        extraNoteEn: 'Added to complete the four-sibling family alongside your uploaded cards.',
      },
      {
        id: 'st_sukoon',
        orderLabelAr: 'الأخ الأصغر',
        orderLabelEn: 'Little Brother',
        nameAr: 'السُّكُون',
        nameEn: 'Sukoon (silent stop)',
        mark: 'ـْ',
        storyAr:
          'الأخ اسمه السكون، وهو دائمًا خائف ومتردد، ولا يأتي إلا إذا سبقته إحدى أخواته، كما أنه يرتجف أثناء النطق فيقول: رْ - زْ.',
        storyEn:
          'Their brother is Sukoon. He is always shy and hesitant, never appears unless one of his sisters walks before him, and pauses softly when pronounced: r - z.',
        speakAr: 'الأخ اسمه السكون، وهو دائمًا خائف ومتردد، ولا يأتي إلا إذا سبقته إحدى أخواته، كما أنه يرتجف أثناء النطق فيقول: أَرْ، أَزْ.',
        examples: [
          { text: 'رْ', speak: 'أَرْ' },
          { text: 'زْ', speak: 'أَزْ' },
        ],
        image: yemenStorySukoonImg,
        accentHex: '#2F5D46',
        softBgHex: '#E6EFE9',
      },
    ],
    sukoonStoryBox: {
      titleAr: 'قِصَّةُ السُّكُون: كَيْفَ نَنْطِقُ الحَرْفَ السَّاكِنَ؟',
      titleEn: 'The Story of Sukoon: How Do We Pronounce It?',
      narrationAr:
        'السُّكون طفلٌ صغير لا يتحرك ويثبت مكانه، وهو ضعيف للغاية لا يُنطق بمفرده مطلقًا! ولكن تأتي الحركة (الفتحة أو الكسرة أو الضمة) فتأخذ بيده فينطق معها نطقًا واحدًا بدون تجزئة، مع وقفة لطيفة عند الحرف الساكن.',
      narrationEn:
        'Sukoon is a tiny child who stays still in one place and is too quiet to be pronounced alone! So one of his sisters (Fatha, Kasra, or Damma) holds his hand so they are pronounced together as ONE smooth beat with a gentle pause on the Sukoon letter.',
      speakAr:
        'السكون طفل صغير لا يتحرك ويثبت مكانه، وهو ضعيف للغاية لا ينطق بمفرده مطلقًا. ولكن تأتي الحركة فينطق معها نطقًا واحدًا بدون تجزئة، مع وقفة عند الحرف الساكن.',
      image: yemenStorySukoonRuleImg,
      pairs: [
        { id: 'sp_ab', moving: 'أَ', sukoon: 'بْ', combined: 'أَبْ', wordHintAr: 'مثل: أَبْ (بداية سهلة)', wordHintEn: 'ab (with Fatha)', speak: 'أَبْ', accentHex: '#C85337' },
        { id: 'sp_min', moving: 'مِ', sukoon: 'نْ', combined: 'مِنْ', wordHintAr: 'مثل: مِنْ', wordHintEn: 'min (with Kasra)', speak: 'مِنْ', accentHex: '#2A9D8F' },
        { id: 'sp_qul', moving: 'قُ', sukoon: 'لْ', combined: 'قُلْ', wordHintAr: 'مثل: قُلْ', wordHintEn: 'qul (with Damma)', speak: 'قُلْ', accentHex: '#B68514' },
        { id: 'sp_bayt', moving: 'بَ', sukoon: 'يْ', combined: 'بَيْ', wordHintAr: 'في كلمة: بَيْت', wordHintEn: 'in bayt (house)', speak: 'بَيْ، بَيْت', accentHex: '#C85337' },
        { id: 'sp_shams', moving: 'شَ', sukoon: 'مْ', combined: 'شَمْ', wordHintAr: 'في كلمة: شَمْس', wordHintEn: 'in shams (sun)', speak: 'شَمْ، شَمْس', accentHex: '#2F5D46' },
        { id: 'sp_ukht', moving: 'أُ', sukoon: 'خْ', combined: 'أُخْ', wordHintAr: 'في كلمة: أُخْت', wordHintEn: 'in ukht (sister)', speak: 'أُخْ، أُخْت', accentHex: '#B68514' },
      ],
    },
    traceLetters: ['فَ', 'نُ', 'بِ', 'بْ'],
    copyWords: ['فَرَح', 'أُخْت', 'بِنْت', 'أَبْ', 'مِنْ', 'قُلْ', 'شَمْس', 'بَيْت'],
  },
};

export function getTextbookLesson(lessonId: string): TextbookLessonData | undefined {
  return TEXTBOOK_LESSONS[lessonId];
}
