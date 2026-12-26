import type {
  Course,
  Lesson,
  LessonActivity,
  PlacementQuestion,
  Plan,
  Program,
  PublicCertificate,
  PublicTeacher,
  Testimonial,
  VocabularyCard,
} from '@/src/types/academy';

import fennecHeroScene from '@/src/assets/images/fennec_hero_scene_1797887348898.jpg';
import fennecKidsLearning from '@/src/assets/images/fennec_kids_learning_1797887349201.jpg';
import fennecCelebrate from '@/src/assets/images/fennec_celebrate_1797887348042.jpg';
import dhadEditorialAtelier from '@/src/assets/images/dhad_editorial_atelier_1798138260679.jpg';
import dhadHeritageArch from '@/src/assets/images/dhad_heritage_arch_stage_1798138259831.jpg';
import adultsMsaImg from '@/src/assets/images/adults_msa_program_1797878303857.jpg';
import classroomPreviewImg from '@/src/assets/images/live_classroom_preview_1797878304728.jpg';
import leadTeacherImg from '@/src/assets/images/teacher_portrait_lead_1797878304864.jpg';
import kidsTeacherImg from '@/src/assets/images/teacher_portrait_kids_1797883013122.jpg';
import academicTeacherImg from '@/src/assets/images/teacher_portrait_academic_1797883013933.jpg';
import previewGreetingsImg from '@/src/assets/images/lesson_preview_greetings_1797883014150.jpg';
import previewReadingImg from '@/src/assets/images/lesson_preview_reading_1797883014674.jpg';
import previewKidsImg from '@/src/assets/images/lesson_preview_kids_letters_1797883015449.jpg';
import studyBannerImg from '@/src/assets/images/student_study_banner_1797883016451.jpg';
import heroQuranLightImg from '@/src/assets/images/hero_global_quran_light_1798309885912.jpg';
import heroMuslimLearnerImg from '@/src/assets/images/hero_muslim_learner_online_1798309886608.jpg';
import heroGlobalBoyImg from '@/src/assets/images/hero_global_boy_arabic_1798309885939.jpg';
import heroArabicPenImg from '@/src/assets/images/hero_arabic_pen_script_1798309886221.jpg';
import arabicKidsLearningImg from '@/src/assets/images/arabic_kids_learning_1798309252215.jpg';
import arabicCultureCalligraphyImg from '@/src/assets/images/arabic_culture_calligraphy_1798309254963.jpg';
import arabicLiveTutoringImg from '@/src/assets/images/arabic_live_tutoring_1798309253279.jpg';

export const ACADEMY_IMAGES = {
  hero: fennecHeroScene,
  heroQuran: heroQuranLightImg,
  heroMuslimWoman: heroMuslimLearnerImg,
  heroGlobalBoy: heroGlobalBoyImg,
  heroCalligraphyHand: heroArabicPenImg,
  kids: fennecKidsLearning,
  kidsStudyPhoto: arabicKidsLearningImg,
  cultureCalligraphy: arabicCultureCalligraphyImg,
  liveTutoringPhoto: arabicLiveTutoringImg,
  celebrate: fennecCelebrate,
  atelier: dhadEditorialAtelier,
  heritageArch: dhadHeritageArch,
  adults: adultsMsaImg,
  classroom: classroomPreviewImg,
  leadTeacher: leadTeacherImg,
  kidsTeacher: kidsTeacherImg,
  academicTeacher: academicTeacherImg,
  previewGreetings: previewGreetingsImg,
  previewReading: previewReadingImg,
  previewKids: previewKidsImg,
  studyBanner: studyBannerImg,
};

export function getTeacherAvatarFallback(teacher: { id?: string; displayName?: string; avatarUrl?: string }): string | undefined {
  if (teacher.avatarUrl) return teacher.avatarUrl;
  const key = `${teacher.id || ''} ${teacher.displayName || ''}`.toLowerCase();
  if (key.includes('tariq')) return ACADEMY_IMAGES.leadTeacher;
  if (key.includes('amira')) return ACADEMY_IMAGES.kidsTeacher;
  if (key.includes('karim')) return ACADEMY_IMAGES.academicTeacher;
  return undefined;
}

export function getPreviewImageForLesson(lesson: { id?: string; levelCode?: string; courseId?: string }, index = 0): string {
  const key = `${lesson.id || ''} ${lesson.courseId || ''} ${lesson.levelCode || ''}`.toLowerCase();
  if (key.includes('pre-a1') || key.includes('pre_a1') || key.includes('_k_') || key.includes('kids')) {
    return ACADEMY_IMAGES.previewKids;
  }
  if (key.includes('b1') || key.includes('b2') || key.includes('media') || key.includes('reading')) {
    return ACADEMY_IMAGES.previewReading;
  }
  const cycle = [ACADEMY_IMAGES.previewGreetings, ACADEMY_IMAGES.previewReading, ACADEMY_IMAGES.previewKids];
  return cycle[index % cycle.length];
}

export const SEED_PROGRAMS: Omit<Program, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'prog_msa_kids',
    slug: 'msa-foundations-kids',
    titleEn: 'MSA Foundations for Kids',
    titleAr: 'أساسيات الفصحى للأطفال',
    descriptionEn:
      'Structured Modern Standard Arabic literacy for ages 6–14 using clear vowelized script, guided phonics, short stories, and parent-linked progress oversight.',
    descriptionAr:
      'برنامج تأسيسي منظم للعربية الفصحى الحديثة للأعمار ٦–١٤ سنة يجمع بين الحروف المشكولة والقصص القصيرة ومتابعة ولي الأمر.',
    targetAgeGroup: 'kids',
    trackCode: 'MSA_KIDS',
    levels: ['Pre-A1', 'A1', 'A2'],
    estimatedWeeks: 24,
    priceUsd: 240,
    status: 'published',
  },
  {
    id: 'prog_msa_adults',
    slug: 'msa-mastery-adults',
    titleEn: 'MSA Mastery for Adults',
    titleAr: 'إتقان الفصحى للبالغين',
    descriptionEn:
      'Comprehensive Modern Standard Arabic for adults from script mastery to reading articles, structured grammar, listening comprehension, and formal speaking.',
    descriptionAr:
      'برنامج متكامل للعربية الفصحى الحديثة للبالغين من إتقان القراءة والكتابة إلى فهم المقالات والقواعد والمحادثة الرسمية.',
    targetAgeGroup: 'adults',
    trackCode: 'MSA_ADULTS',
    levels: ['Pre-A1', 'A1', 'A2', 'B1', 'B2'],
    estimatedWeeks: 36,
    priceUsd: 360,
    status: 'published',
  },
];

export const SEED_COURSES: Omit<Course, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'crs_kids_pre_a1',
    programId: 'prog_msa_kids',
    levelCode: 'Pre-A1',
    titleEn: 'First Letters & Greetings',
    titleAr: 'الحروف الأولى والتحيات',
    summaryEn: 'Recognize core Arabic letters, short vowels (Harakat), and everyday greetings.',
    summaryAr: 'التعرف على الحروف العربية الأساسية والحركات القصيرة والتحيات اليومية.',
    curriculumVersion: 1,
    estimatedHours: 16,
    lessonCount: 2,
    status: 'published',
  },
  {
    id: 'crs_kids_a1',
    programId: 'prog_msa_kids',
    levelCode: 'A1',
    titleEn: 'My Family & School Day',
    titleAr: 'عائلتي ويومي الدراسي',
    summaryEn: 'Build short nominal sentences about family, classroom objects, and daily routines.',
    summaryAr: 'بناء جمل اسمية قصيرة حول العائلة وأدوات الصف والروتين اليومي.',
    curriculumVersion: 1,
    estimatedHours: 20,
    lessonCount: 2,
    status: 'published',
  },
  {
    id: 'crs_adults_a1',
    programId: 'prog_msa_adults',
    levelCode: 'A1',
    titleEn: 'Core Introductions & Daily MSA',
    titleAr: 'التعريف بالنفس والعربية اليومية',
    summaryEn: 'Confident self-introduction, pronouns, question particles, and practical formal dialogues.',
    summaryAr: 'التعريف بالنفس بثقة واستخدام الضمائر وأدوات الاستفهام وحوارات الفصحى العملية.',
    curriculumVersion: 1,
    estimatedHours: 24,
    lessonCount: 2,
    status: 'published',
  },
  {
    id: 'crs_adults_b1',
    programId: 'prog_msa_adults',
    levelCode: 'B1',
    titleEn: 'Reading Press & Formal Expression',
    titleAr: 'قراءة الأخبار والتعبير الرسمي',
    summaryEn: 'Understand short MSA news summaries, root-pattern vocabulary, and structured paragraph writing.',
    summaryAr: 'فهم ملخصات الأخبار بالفصحى والمفردات وفق الجذور والأوزان وكتابة فقرات منظمة.',
    curriculumVersion: 1,
    estimatedHours: 30,
    lessonCount: 2,
    status: 'published',
  },
];

export const SEED_LESSONS: Omit<Lesson, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'lsn_k_pre_1',
    courseId: 'crs_kids_pre_a1',
    moduleTitleEn: 'Unit 1 · Warm Greetings',
    moduleTitleAr: 'الوحدة ١ · التحيات',
    sequence: 1,
    titleEn: 'Saying Hello & My Name Is',
    titleAr: 'السلام عليكم واسمي',
    levelCode: 'Pre-A1',
    curriculumVersion: 1,
    estimatedMinutes: 15,
    arabicPassage: 'السَّلَامُ عَلَيْكُمْ! أَنَا زَيْدٌ. كَيْفَ حَالُكَ؟ أَنَا بِخَيْرٍ، شُكْرًا.',
    transliteration: 'As-salamu alaykum! Ana Zayd. Kayfa haluka? Ana bi-khayr, shukran.',
    englishExplanation:
      'In Modern Standard Arabic, greetings start warmly with As-salamu alaykum. Use "Ana" (I) followed by your name to introduce yourself clearly.',
    isFreePreview: true,
    status: 'published',
  },
  {
    id: 'lsn_k_pre_2',
    courseId: 'crs_kids_pre_a1',
    moduleTitleEn: 'Unit 1 · Warm Greetings',
    moduleTitleAr: 'الوحدة ١ · التحيات',
    sequence: 2,
    titleEn: 'Short Vowels: Fatha, Kasra, Damma',
    titleAr: 'الحركات القصيرة: الفتحة والكسرة والضمة',
    levelCode: 'Pre-A1',
    curriculumVersion: 1,
    estimatedMinutes: 20,
    arabicPassage: 'بَ (با قصيرة) · بِ (بي قصيرة) · بُ (بو قصيرة). بَابٌ · كِتَابٌ · بُرْتُقَالٌ.',
    transliteration: 'ba · bi · bu. Babun (door) · Kitabun (book) · Burtuqalun (orange).',
    englishExplanation:
      'Fatha adds an "a" sound above the letter, Kasra adds an "i" sound below, and Damma adds a short "u" sound above.',
    isFreePreview: false,
    status: 'published',
  },
  {
    id: 'lsn_k_a1_1',
    courseId: 'crs_kids_a1',
    moduleTitleEn: 'Unit 1 · At Home',
    moduleTitleAr: 'الوحدة ١ · في المنزل',
    sequence: 1,
    titleEn: 'Meet My Family',
    titleAr: 'تعرّف إلى عائلتي',
    levelCode: 'A1',
    curriculumVersion: 1,
    estimatedMinutes: 20,
    arabicPassage: 'هَذَا أَبِي وَهَذِهِ أُمِّي. نَسْكُنُ فِي بَيْتٍ جَمِيلٍ مَعَ جَدَّتِي.',
    transliteration: 'Hadha abi wa hadhihi ummi. Naskunu fi baytin jamilin ma‘a jaddati.',
    englishExplanation:
      'Notice how Arabic uses "Hadha" (this - masculine) for father and "Hadhihi" (this - feminine) for mother.',
    isFreePreview: true,
    status: 'published',
  },
  {
    id: 'lsn_k_a1_2',
    courseId: 'crs_kids_a1',
    moduleTitleEn: 'Unit 2 · Classroom',
    moduleTitleAr: 'الوحدة ٢ · في الصف',
    sequence: 2,
    titleEn: 'Inside My School Bag',
    titleAr: 'في حقيبتي المدرسية',
    levelCode: 'A1',
    curriculumVersion: 1,
    estimatedMinutes: 18,
    arabicPassage: 'فِي حَقِيبَتِي كِتَابٌ وَقَلَمٌ وَدَفْتَرٌ. أُحِبُّ القِرَاءَةَ فِي الصَّفِّ.',
    transliteration: 'Fi haqibati kitabun wa qalamun wa daftarun. Uhibbu al-qira’ata fi as-saff.',
    englishExplanation:
      'The possessive suffix "-i" attaches to the end of a noun to mean "my" (haqiba -> haqibati, my bag).',
    isFreePreview: false,
    status: 'published',
  },
  {
    id: 'lsn_a_a1_1',
    courseId: 'crs_adults_a1',
    moduleTitleEn: 'Module 1 · Formal Introductions',
    moduleTitleAr: 'الوحدة ١ · التعارف الرسمي',
    sequence: 1,
    titleEn: 'Introducing Your City & Profession',
    titleAr: 'التعريف بالمدينة والمهنة',
    levelCode: 'A1',
    curriculumVersion: 1,
    estimatedMinutes: 25,
    arabicPassage: 'مَرْحَبًا، أَنَا لَيْلَى مِنْ مَدِينَةِ لَنْدَنَ. أَعْمَلُ مُهَنْدِسَةً وَأَتَعَلَّمُ اللُّغَةَ العَرَبِيَّةَ الفُصْحَى.',
    transliteration: 'Marhaban, ana Layla min madinati Landan. A‘malu muhandisatan wa ata‘allamu al-lughata al-‘arabiyyata al-fusha.',
    englishExplanation:
      'Notice the nominal introduction "Ana Layla min..." followed by the present-tense verb "A‘malu" (I work) and "Ata‘allamu" (I am learning).',
    isFreePreview: true,
    status: 'published',
  },
  {
    id: 'lsn_a_a1_2',
    courseId: 'crs_adults_a1',
    moduleTitleEn: 'Module 1 · Formal Introductions',
    moduleTitleAr: 'الوحدة ١ · التعارف الرسمي',
    sequence: 2,
    titleEn: 'Asking Polite Questions (Hal, Ayna, Kayfa)',
    titleAr: 'أدوات الاستفهام الأساسية',
    levelCode: 'A1',
    curriculumVersion: 1,
    estimatedMinutes: 25,
    arabicPassage: 'هَلْ تَتَكَلَّمُ العَرَبِيَّةَ؟ أَيْنَ تَدْرُسُ؟ كَيْفَ تَصِلُ إِلَى المَكْتَبَةِ؟',
    transliteration: 'Hal tatakallamu al-‘arabiyyata? Ayna tadrusu? Kayfa tasilu ila al-maktabati?',
    englishExplanation:
      'Use "Hal" for yes/no questions, "Ayna" for where, and "Kayfa" for how. Verb conjugation follows the pronoun directly without needing an auxiliary "do".',
    isFreePreview: false,
    status: 'published',
  },
  {
    id: 'lsn_a_b1_1',
    courseId: 'crs_adults_b1',
    moduleTitleEn: 'Module 1 · Media & Culture',
    moduleTitleAr: 'الوحدة ١ · الإعلام والثقافة',
    sequence: 1,
    titleEn: 'Understanding Short News Leads',
    titleAr: 'فهم مقدمات الأخبار القصيرة',
    levelCode: 'B1',
    curriculumVersion: 1,
    estimatedMinutes: 30,
    arabicPassage: 'أَعْلَنَتِ المَكْتَبَةُ الوَطَنِيَّةُ عَنْ إِطْلَاقِ بَرْنَامَجٍ رَقْمِيٍّ لِإِتَاحَةِ المَخْطُوطَاتِ التَّارِيخِيَّةِ لِلْبَاحِثِينَ حَوْلَ العَالَمِ.',
    transliteration: 'A‘lanat al-maktabatu al-wataniyyatu ‘an itlaqi barnamajin raqmiyyin li-itahati al-makhtutati at-tarikhiyyati lil-bahithina hawla al-‘alam.',
    englishExplanation:
      'MSA news leads frequently open with a past-tense verb (Verb-Subject-Object). Identify the root k-t-b in "maktaba" (library) and kh-t-t in "makhtutat" (manuscripts).',
    isFreePreview: true,
    status: 'published',
  },
  {
    id: 'lsn_a_b1_2',
    courseId: 'crs_adults_b1',
    moduleTitleEn: 'Module 2 · Structured Writing',
    moduleTitleAr: 'الوحدة ٢ · الكتابة المنظمة',
    sequence: 2,
    titleEn: 'Connectors for Cohesive Paragraphs',
    titleAr: 'أدوات الربط لكتابة فقرات متماسكة',
    levelCode: 'B1',
    curriculumVersion: 1,
    estimatedMinutes: 30,
    arabicPassage: 'عِلَاوَةً عَلَى ذَلِكَ، يُسَاعِدُ التَّدْرِيبُ اليَوْمِيُّ عَلَى تَثْبِيتِ المُفْرَدَاتِ. لِذَلِكَ نَنصَحُ بِمُرَاجَعَةٍ قَصِيرَةٍ كُلَّ مَسَاءٍ.',
    transliteration: '‘Ilawatan ‘ala dhalika, yusa‘idu at-tadribu al-yawmiyyu ‘ala tathbiti al-mufradat. Li-dhalika nansahu bi-muraja‘atin qasiratin kulla masa’.',
    englishExplanation:
      'Use connectors like "‘Ilawatan ‘ala dhalika" (furthermore) and "Li-dhalika" (therefore) to elevate writing from simple sentences into formal prose.',
    isFreePreview: false,
    status: 'published',
  },
];

export const SEED_VOCABULARY: Record<string, VocabularyCard[]> = {
  lsn_k_pre_1: [
    {
      id: 'v1',
      arabic: 'السَّلَامُ عَلَيْكُمْ',
      transliteration: 'As-salamu alaykum',
      meaningEn: 'Peace be upon you (formal hello)',
      meaningAr: 'تحية الإسلام والسلام',
      exampleAr: 'السَّلَامُ عَلَيْكُمْ يَا أُسْتَاذُ.',
      exampleEn: 'Hello, teacher.',
      skill: 'speaking',
    },
    {
      id: 'v2',
      arabic: 'بِخَيْرٍ',
      transliteration: 'Bi-khayr',
      meaningEn: 'Well / Doing fine',
      meaningAr: 'بحالة جيدة',
      exampleAr: 'أَنَا بِخَيْرٍ، شُكْرًا لَكَ.',
      exampleEn: 'I am doing well, thank you.',
      skill: 'listening',
    },
  ],
  lsn_a_a1_1: [
    {
      id: 'v3',
      arabic: 'أَعْمَلُ',
      transliteration: 'A‘malu',
      meaningEn: 'I work',
      meaningAr: 'أؤدي عملي',
      exampleAr: 'أَعْمَلُ فِي مَكْتَبٍ قَرِيبٍ.',
      exampleEn: 'I work in a nearby office.',
      skill: 'speaking',
    },
    {
      id: 'v4',
      arabic: 'الفُصْحَى',
      transliteration: 'Al-Fusha',
      meaningEn: 'Modern Standard Arabic',
      meaningAr: 'اللغة العربية الفصحى',
      exampleAr: 'أَدْرُسُ العَرَبِيَّةَ الفُصْحَى بانتِظَامٍ.',
      exampleEn: 'I study Modern Standard Arabic regularly.',
      skill: 'reading',
    },
    {
      id: 'v5',
      arabic: 'مَدِينَةٌ',
      transliteration: 'Madinatun',
      meaningEn: 'City',
      meaningAr: 'مدينة سكنية',
      exampleAr: 'لَنْدَنُ مَدِينَةٌ كَبِيرَةٌ.',
      exampleEn: 'London is a large city.',
      skill: 'writing',
    },
  ],
  lsn_a_b1_1: [
    {
      id: 'v6',
      arabic: 'مَخْطُوطَاتٌ',
      transliteration: 'Makhtutat',
      meaningEn: 'Manuscripts',
      meaningAr: 'كتب مكتوبة بخط اليد',
      exampleAr: 'تَحْفَظُ المَكْتَبَةُ مَخْطُوطَاتٍ نَادِرَةً.',
      exampleEn: 'The library preserves rare manuscripts.',
      skill: 'reading',
    },
    {
      id: 'v7',
      arabic: 'بَاحِثُونَ',
      transliteration: 'Bahithun',
      meaningEn: 'Researchers',
      meaningAr: 'دارسون وباحثون',
      exampleAr: 'يَسْتَفِيدُ البَاحِثُونَ مِنَ الأَرْشِيفِ الرَّقْمِيِّ.',
      exampleEn: 'Researchers benefit from the digital archive.',
      skill: 'reading',
    },
  ],
};

export const SEED_ACTIVITIES: Record<string, LessonActivity[]> = {
  lsn_k_pre_1: [
    {
      id: 'act_k1_mc',
      lessonId: 'lsn_k_pre_1',
      type: 'multiple_choice',
      promptEn: 'What is the polite reply to "Kayfa haluka?" (How are you?)',
      promptAr: 'ما الإجابة المناسبة لسؤال "كَيْفَ حَالُكَ؟"',
      arabicCue: 'كَيْفَ حَالُكَ؟',
      options: ['أَنَا بِخَيْرٍ، شُكْرًا', 'مَدِينَةٌ كَبِيرَةٌ', 'هَذَا كِتَابٌ'],
      correctAnswer: 'أَنَا بِخَيْرٍ، شُكْرًا',
      explanationEn: '"Ana bi-khayr, shukran" means "I am well, thank you."',
      explanationAr: 'تعني "أنا بخير، شكراً" وتُستخدم للرد على السؤال عن الحال.',
      points: 50,
    },
    {
      id: 'act_k1_order',
      lessonId: 'lsn_k_pre_1',
      type: 'word_order',
      promptEn: 'Arrange the Arabic words to say: "I am Zayd."',
      promptAr: 'رتّب الكلمات لتكوين جملة: "أنا زيد"',
      orderedTokens: ['أَنَا', 'زَيْدٌ'],
      explanationEn: 'Arabic nominal sentences place the pronoun first followed by the name.',
      explanationAr: 'تبدأ الجملة الاسمية بالضمير "أنا" ثم الاسم.',
      points: 50,
    },
  ],
  lsn_a_a1_1: [
    {
      id: 'act_a1_mc',
      lessonId: 'lsn_a_a1_1',
      type: 'multiple_choice',
      promptEn: 'Which phrase means "I am learning Modern Standard Arabic"?',
      promptAr: 'أي عبارة تعني "أتعلّم اللغة العربية الفصحى"؟',
      arabicCue: 'أَتَعَلَّمُ ...',
      options: ['أَعْمَلُ فِي مَكْتَبٍ', 'أَتَعَلَّمُ اللُّغَةَ العَرَبِيَّةَ الفُصْحَى', 'أَيْنَ تَدْرُسُ؟'],
      correctAnswer: 'أَتَعَلَّمُ اللُّغَةَ العَرَبِيَّةَ الفُصْحَى',
      explanationEn: 'The verb "ata‘allamu" directly expresses "I learn / I am learning".',
      explanationAr: 'الفعل "أتعلم" يدل على المتكلم المفرد في الزمن المضارع.',
      points: 40,
    },
    {
      id: 'act_a1_match',
      lessonId: 'lsn_a_a1_1',
      type: 'matching',
      promptEn: 'Match each Arabic word to its English meaning.',
      promptAr: 'طابق كل كلمة عربية بمعناها الصحيح.',
      matchPairs: [
        { leftAr: 'مَدِينَةٌ', rightEn: 'City' },
        { leftAr: 'أَعْمَلُ', rightEn: 'I work' },
        { leftAr: 'الفُصْحَى', rightEn: 'Standard Arabic' },
      ],
      explanationEn: 'Mastering high-frequency nouns and present verbs accelerates conversational confidence.',
      explanationAr: 'إتقان المفردات الأساسية يسرّع الفهم والتعبير.',
      points: 30,
    },
    {
      id: 'act_a1_fill',
      lessonId: 'lsn_a_a1_1',
      type: 'fill_blank',
      promptEn: 'Fill in the missing Arabic preposition: "أنا ليلى ___ مدينة لندن."',
      promptAr: 'أكمل حرف الجر المناسب: "أنا ليلى ___ مدينة لندن."',
      options: ['مِنْ', 'إِلَى', 'عَلَى'],
      correctAnswer: 'مِنْ',
      explanationEn: '"Min" means "from" when stating your home city or country.',
      explanationAr: 'حرف الجر "مِنْ" يُستخدم للتعبير عن بلد أو مدينة القدوم.',
      points: 30,
    },
  ],
  lsn_a_b1_1: [
    {
      id: 'act_b1_read',
      lessonId: 'lsn_a_b1_1',
      type: 'reading',
      promptEn: 'According to the news lead, who benefits from the digital manuscripts program?',
      promptAr: 'وفقاً للخبر، مَن المستفيد من إتاحة المخطوطات الرقمية؟',
      arabicCue: 'لِلْبَاحِثِينَ حَوْلَ العَالَمِ',
      options: ['Researchers around the world', 'Elementary schools only', 'Local bookstores'],
      correctAnswer: 'Researchers around the world',
      explanationEn: '"Lil-bahithina hawla al-‘alam" explicitly translates to "for researchers around the world".',
      explanationAr: 'تشير عبارة "للباحثين حول العالم" إلى المستفيدين من البرنامج.',
      points: 50,
    },
    {
      id: 'act_b1_write',
      lessonId: 'lsn_a_b1_1',
      type: 'writing',
      promptEn: 'Write one short Arabic sentence explaining why you study Modern Standard Arabic.',
      promptAr: 'اكتب جملة عربية قصيرة توضح فيها سبب تعلمك للعربية الفصحى.',
      explanationEn: 'Writing reinforces root-pattern recall and formal connector usage.',
      explanationAr: 'تساعد الكتابة على تثبيت المفردات والتراكيب الرسمية.',
      points: 50,
    },
  ],
};

export function getActivitiesForLesson(lesson: Lesson): LessonActivity[] {
  if (SEED_ACTIVITIES[lesson.id]) return SEED_ACTIVITIES[lesson.id];
  return [
    {
      id: `act_gen_mc_${lesson.id}`,
      lessonId: lesson.id,
      type: 'multiple_choice',
      promptEn: `Confirm comprehension for "${lesson.titleEn}": which statement best describes the lesson focus?`,
      promptAr: `تأكيد الفهم لدرس "${lesson.titleAr}": أي خيار يصف محور الدرس بدقة؟`,
      arabicCue: lesson.arabicPassage?.slice(0, 60) || lesson.titleAr,
      options: [
        lesson.englishExplanation?.slice(0, 72) || 'Practicing Modern Standard Arabic structure and vocabulary.',
        'Unrelated dialect slang outside the MSA syllabus.',
        'Skipping reading comprehension completely.',
      ],
      correctAnswer: lesson.englishExplanation?.slice(0, 72) || 'Practicing Modern Standard Arabic structure and vocabulary.',
      explanationEn: 'Reviewing the core Arabic passage carefully prepares you for your live teacher session.',
      explanationAr: 'مراجعة النص العربي الأساسي يهيئك للحصة المباشرة مع المعلم.',
      points: 100,
    },
  ];
}

export const SEED_PUBLIC_TEACHERS: PublicTeacher[] = [
  {
    id: 'tch_dr_tariq',
    displayName: 'Dr. Tariq Al-Mansoor',
    titleEn: 'Lead MSA Curriculum Educator',
    titleAr: 'كبير معلمي مناهج الفصحى',
    bioEn: 'Specializes in structured Modern Standard Arabic literacy for adult beginners through B2 media reading, with clear English grammatical bridges.',
    bioAr: 'متخصص في تعليم الفصحى الحديثة للبالغين من المستوى التأسيسي حتى قراءة الإعلام.',
    qualification: 'PhD Arabic Applied Linguistics',
    experienceYears: 14,
    languages: ['Arabic', 'English'],
    ageGroups: ['adults'],
    levels: ['A1', 'A2', 'B1', 'B2'],
    avatarUrl: ACADEMY_IMAGES.leadTeacher,
    status: 'active',
  },
  {
    id: 'tch_amira_hassan',
    displayName: 'Ustadha Amira Hassan',
    titleEn: 'Senior Kids Arabic Specialist',
    titleAr: 'أخصائية تعليم العربية للأطفال',
    bioEn: 'Dedicated to warm, encouraging early literacy using vowelized Arabic reading, phonics rhythm, and interactive parent feedback loops.',
    bioAr: 'متخصصة في تأسيس الأطفال بأسلوب هادئ ومشجع يعتمد على القراءة المشكولة وتواصل دوري مع ولي الأمر.',
    qualification: 'MA Teaching Arabic to Non-Native Speakers',
    experienceYears: 9,
    languages: ['Arabic', 'English'],
    ageGroups: ['kids'],
    levels: ['Pre-A1', 'A1', 'A2'],
    avatarUrl: ACADEMY_IMAGES.kidsTeacher,
    status: 'active',
  },
  {
    id: 'tch_karim_nabil',
    displayName: 'Ustadh Karim Nabil',
    titleEn: 'Conversation & Assessment Instructor',
    titleAr: 'مدرب المحادثة والتقييم الأكاديمي',
    bioEn: 'Guides live 1-to-1 and small group MSA sessions focused on active speaking fluency, formal pronunciation, and CEFR exam readiness.',
    bioAr: 'يقود الحصص الفردية والجماعية لتنمية طلاقة التحدث بالفصحى والاستعداد لاختبارات المستوى.',
    qualification: 'BA Arabic Literature · Certified AFL Tutor',
    experienceYears: 7,
    languages: ['Arabic', 'English', 'French'],
    ageGroups: ['kids', 'adults'],
    levels: ['A1', 'A2', 'B1', 'B2', 'C1'],
    avatarUrl: ACADEMY_IMAGES.academicTeacher,
    status: 'active',
  },
];

export const SEED_PLANS: Plan[] = [
  {
    id: 'plan_self_paced',
    code: 'SELF_PACED',
    nameEn: 'Self-Paced MSA',
    nameAr: 'التعلم الذاتي للفصحى',
    billingType: 'monthly',
    priceUsd: 29,
    currency: 'USD',
    liveCreditsMonthly: 0,
    includesTeacherReview: false,
    targetAudienceEn: 'Independent learners building daily reading & listening habits.',
    targetAudienceAr: 'للمتعلمين المستقلين الراغبين في بناء عادة القراءة والاستماع يومياً.',
    status: 'active',
  },
  {
    id: 'plan_guided',
    code: 'GUIDED_PRO',
    nameEn: 'Guided Study Plan',
    nameAr: 'الخطة الموجهة',
    billingType: 'monthly',
    priceUsd: 59,
    currency: 'USD',
    liveCreditsMonthly: 2,
    includesTeacherReview: true,
    targetAudienceEn: 'Curriculum plus teacher-reviewed assignments & 2 group live classes.',
    targetAudienceAr: 'المنهج الكامل مع تصحيح الواجبات وحصتين جماعيتين شهرياً.',
    status: 'active',
  },
  {
    id: 'plan_private_live',
    code: 'PRIVATE_LIVE',
    nameEn: 'Private 1-to-1 Live',
    nameAr: 'الحصص الفردية المباشرة',
    billingType: 'monthly',
    priceUsd: 129,
    currency: 'USD',
    liveCreditsMonthly: 8,
    includesTeacherReview: true,
    targetAudienceEn: 'Dedicated assigned educator, 8 private live classes & full progress reports.',
    targetAudienceAr: 'معلم معيّن شخصياً مع ٨ حصص فردية شهرياً وتقارير تقدم تفصيلية.',
    status: 'active',
  },
  {
    id: 'plan_full_program',
    code: 'FULL_MSA_PROG',
    nameEn: 'Complete Level Purchase',
    nameAr: 'شراء مستوى كامل',
    billingType: 'one_time',
    priceUsd: 240,
    currency: 'USD',
    liveCreditsMonthly: 6,
    includesTeacherReview: true,
    targetAudienceEn: 'One-time full access to one complete MSA level, assessments & certificate.',
    targetAudienceAr: 'شراء كامل لمستوى واحد مع التقييمات والشهادة الرسمية القابلة للتحقق.',
    status: 'active',
  },
];

export const SEED_CERTIFICATES: PublicCertificate[] = [
  {
    verificationCode: 'GAA-2026-A1-001',
    studentFirstName: 'Layla',
    programTitleEn: 'MSA Mastery for Adults',
    programTitleAr: 'إتقان الفصحى للبالغين',
    levelCode: 'A1',
    issuedAtIso: '2026-11-18T10:00:00.000Z',
    status: 'valid',
  },
];

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pq1',
    level: 'Pre-A1',
    skill: 'vocabulary',
    promptEn: 'What does the Arabic greeting below mean?',
    promptAr: 'ما معنى التحية العربية التالية؟',
    arabicStimulus: 'السَّلَامُ عَلَيْكُمْ',
    options: [
      { id: 'a', labelEn: 'Peace be upon you / Hello', labelAr: 'تحية السلام والترحيب' },
      { id: 'b', labelEn: 'Goodbye', labelAr: 'مع السلامة' },
      { id: 'c', labelEn: 'Open the book', labelAr: 'افتح الكتاب' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'pq2',
    level: 'A1',
    skill: 'reading',
    promptEn: 'Identify the meaning of the highlighted word:',
    promptAr: 'اختر معنى الكلمة المميزة:',
    arabicStimulus: 'هَذَا «كِتَابٌ» جَدِيدٌ.',
    options: [
      { id: 'a', labelEn: 'Door', labelAr: 'باب' },
      { id: 'b', labelEn: 'Book', labelAr: 'كتاب' },
      { id: 'c', labelEn: 'Window', labelAr: 'نافذة' },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'pq3',
    level: 'A1',
    skill: 'grammar',
    promptEn: 'Choose the correct demonstrative pronoun for a feminine noun ("umm" / mother):',
    promptAr: 'اختر اسم الإشارة المناسب لكلمة "أُمِّي":',
    arabicStimulus: '_____ أُمِّي وَهَذَا أَبِي.',
    options: [
      { id: 'a', labelEn: 'هَذَا (Hadha)', labelAr: 'هَذَا' },
      { id: 'b', labelEn: 'هَذِهِ (Hadhihi)', labelAr: 'هَذِهِ' },
      { id: 'c', labelEn: 'هَؤُلَاءِ (Ha’ula’)', labelAr: 'هَؤُلَاءِ' },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'pq4',
    level: 'A2',
    skill: 'grammar',
    promptEn: 'Select the accurate present-tense verb meaning "I study":',
    promptAr: 'اختر الفعل المضارع الصحيح بمعنى "أنا أدرس":',
    arabicStimulus: 'أَنَا _____ اللُّغَةَ العَرَبِيَّةَ كُلَّ يَوْمٍ.',
    options: [
      { id: 'a', labelEn: 'أَدْرُسُ', labelAr: 'أَدْرُسُ' },
      { id: 'b', labelEn: 'يَدْرُسُ', labelAr: 'يَدْرُسُ' },
      { id: 'c', labelEn: 'نَدْرُسُ', labelAr: 'نَدْرُسُ' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'pq5',
    level: 'B1',
    skill: 'reading',
    promptEn: 'What does this news sentence announce?',
    promptAr: 'عمّا تعلن هذه الجملة الإخبارية؟',
    arabicStimulus: 'أَعْلَنَتِ المَكْتَبَةُ عَنْ إِطْلَاقِ بَرْنَامَجٍ رَقْمِيٍّ جَدِيدٍ.',
    options: [
      { id: 'a', labelEn: 'The library closed for renovations', labelAr: 'إغلاق المكتبة للترميم' },
      { id: 'b', labelEn: 'The library announced a new digital program', labelAr: 'إطلاق برنامج رقمي جديد في المكتبة' },
      { id: 'c', labelEn: 'Book prices increased this year', labelAr: 'ارتفاع أسعار الكتب' },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'pq6',
    level: 'B2',
    skill: 'vocabulary',
    promptEn: 'Which connector accurately translates "Furthermore / In addition to that"?',
    promptAr: 'أي أداة ربط تؤدي معنى الإضافة الرسمية؟',
    arabicStimulus: '_____، يُسَاعِدُ التَّدْرِيبُ المُنْتَظِمُ عَلَى الطَّلَاقَةِ.',
    options: [
      { id: 'a', labelEn: 'عِلَاوَةً عَلَى ذَلِكَ', labelAr: 'عِلَاوَةً عَلَى ذَلِكَ' },
      { id: 'b', labelEn: 'رَغْمَ ذَلِكَ', labelAr: 'رَغْمَ ذَلِكَ' },
      { id: 'c', labelEn: 'قَبْلَ قَلِيلٍ', labelAr: 'قَبْلَ قَلِيلٍ' },
    ],
    correctOptionId: 'a',
  },
];

export const ACADEMY_FAQS = [
  {
    qEn: 'Which variety of Arabic does the academy currently teach?',
    aEn: 'Phase 1 launches exclusively with Modern Standard Arabic (MSA / Fusha) for both Kids and Adults across CEFR levels Pre-A1 to C2. Our database supports adding dialects or classical tracks later without changing the platform.',
    qAr: 'ما نوع اللغة العربية المتاح في المرحلة الحالية؟',
    aAr: 'تُركّز المرحلة الأولى على اللغة العربية الفصحى الحديثة فقط للأطفال والبالغين وفق مستويات الإطار الأوروبي، مع بنية بيانات قابلة للتوسع مستقبلاً.',
  },
  {
    qEn: 'What language do teachers use for explanations?',
    aEn: 'All certified educators explain grammar, instructions, and feedback clearly in English while keeping practice passages and live immersion focused on Modern Standard Arabic.',
    qAr: 'ما لغة شرح المعلمين؟',
    aAr: 'يشرح المعلمون المعتمدون القواعد والتعليمات والملاحظات باللغة الإنجليزية بوضوح مع التركيز على الممارسة بالفصحى الحديثة.',
  },
  {
    qEn: 'How are children kept safe on the platform?',
    aEn: 'Child profiles require a linked parent account with explicit consent toggles, hide billing and payment controls completely from the child interface, and expose teacher lesson reports directly to parents.',
    qAr: 'كيف تحمي الأكاديمية الأطفال داخل المنصة؟',
    aAr: 'ترتبط ملفات الأطفال بحساب ولي أمر مع سجل موافقة صريح، وتُخفى بيانات الدفع تماماً عن واجهة الطفل، وتصل تقارير الحصص مباشرة إلى ولي الأمر.',
  },
  {
    qEn: 'Are live payments or external video calls charged in this build?',
    aEn: 'No. Payment checkout and live virtual classrooms operate behind isolated Sandbox Adapters so every enrollment, entitlement, booking, and attendance workflow can be verified safely before connecting production vendors.',
    qAr: 'هل تتم عمليات دفع حقيقية أو مكالمات فيديو خارجية حالياً؟',
    aAr: 'لا. تعمل بوابة الدفع والفصول الافتراضية خلف محولات تجريبية معزولة للتحقق الآمن من جميع المسارات قبل ربط المزودين النهائيين.',
  },
];

export const SEED_TESTIMONIALS: Omit<Testimonial, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'testi_umm_omar',
    authorName: 'Umm Omar',
    roleEn: 'Parent of 9-Year-Old Learner · London',
    roleAr: 'والدة طالب (٩ سنوات) · لندن',
    quoteEn:
      'Within four months my son moved from recognizing disconnected letters to reading full vowelized Arabic stories aloud with confidence. Having parent reports after every live class gives our family complete peace of mind.',
    quoteAr:
      'خلال أربعة أشهر انتقل ابني من تمييز الحروف المتفرقة إلى قراءة القصص العربية المشكولة بصوت واثق. كما تمنحنا تقارير الحصص المباشرة متابعة واضحة ومطمئنة أسبوعاً بعد أسبوع.',
    location: 'London, UK',
    rating: 5,
    featured: true,
    status: 'published',
  },
  {
    id: 'testi_dr_lina',
    authorName: 'Dr. Lina Al-Mansour',
    roleEn: 'B2 Adult Track Learner · Toronto',
    roleAr: 'متعلمة في مسار البالغين B2 · تورونتو',
    quoteEn:
      'Most platforms jump between dialects without structure. Dhad treats Modern Standard Arabic like a serious academic discipline—with versioned syllabi, thoughtful human corrections, and clear English explanations.',
    quoteAr:
      'تخلط معظم التطبيقات بين العاميات بلا منهجية واضحة. أمّا منصة ضَاد فتتعامل مع الفصحى كمسار أكاديمي رصين، بمناهج متدرجة وتصحيح شخصي من المعلم وشرح إنجليزي سلس.',
    location: 'Toronto, Canada',
    rating: 5,
    featured: false,
    status: 'published',
  },
  {
    id: 'testi_yusuf_family',
    authorName: 'Yusuf & Sarah K.',
    roleEn: 'Family Plan Subscribers · Kuala Lumpur',
    roleAr: 'مشتركا باقة العائلة · كوالالمبور',
    quoteEn:
      'Our two daughters practice tracing letters on the tablet while the mascot celebrates each attempt, and we never have to worry about ads or random social chats inside their portal.',
    quoteAr:
      'تتدرب ابنتانا على كتابة الحروف باللمس في بيئة هادئة وآمنة خالية تماماً من الإعلانات أو الدردشات المفتوحة، مع إشراف مباشر من المعلمة وتزامن رائع مع توقيتنا المحلي.',
    location: 'Kuala Lumpur, Malaysia',
    rating: 5,
    featured: false,
    status: 'published',
  },
];

export const DEFAULT_SLOT_OFFSETS_HOURS = [24, 28, 48, 52, 72, 76];
