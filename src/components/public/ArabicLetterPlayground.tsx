import { useState } from 'react';
import { Sparkles, Volume2 } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { DhadMascot } from '@/src/components/ui/DhadMascot';

interface LetterTile {
  id: string;
  letter: string;
  letterNameAr: string;
  letterNameEn: string;
  wordAr: string;
  translit: string;
  meaningEn: string;
  meaningAr: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  shadowColor: string;
}

const KIDS_LETTERS: LetterTile[] = [
  {
    id: 'dad',
    letter: 'ض',
    letterNameAr: 'ضَاد',
    letterNameEn: 'Dhad',
    wordAr: 'ضِفْدَع',
    translit: 'Difdaʿ',
    meaningEn: 'Frog',
    meaningAr: 'ضفدع',
    bgClass: 'bg-[#E4F6F1] hover:bg-[#D4F0E8]',
    borderClass: 'border-[#7ACCB9]',
    textClass: 'text-[#0F6B5C]',
    shadowColor: '#58B5A0',
  },
  {
    id: 'alif',
    letter: 'أ',
    letterNameAr: 'أَلِف',
    letterNameEn: 'Alif',
    wordAr: 'أَرْنَب',
    translit: 'Arnab',
    meaningEn: 'Rabbit',
    meaningAr: 'أرنب',
    bgClass: 'bg-[#FFF5D9] hover:bg-[#FFEDC0]',
    borderClass: 'border-[#EBB84D]',
    textClass: 'text-[#9F680A]',
    shadowColor: '#D9A02E',
  },
  {
    id: 'ba',
    letter: 'ب',
    letterNameAr: 'بَاء',
    letterNameEn: 'Baa',
    wordAr: 'بَطَّة',
    translit: 'Baṭṭa',
    meaningEn: 'Duck',
    meaningAr: 'بطة',
    bgClass: 'bg-[#E7F3FC] hover:bg-[#D5EAFA]',
    borderClass: 'border-[#75B4E0]',
    textClass: 'text-[#1E6291]',
    shadowColor: '#5399CB',
  },
  {
    id: 'ta',
    letter: 'ت',
    letterNameAr: 'تَاء',
    letterNameEn: 'Taa',
    wordAr: 'تُفَّاح',
    translit: 'Tuffāḥ',
    meaningEn: 'Apple',
    meaningAr: 'تفاح',
    bgClass: 'bg-[#FFEBE7] hover:bg-[#FFDBD4]',
    borderClass: 'border-[#EC8D7E]',
    textClass: 'text-[#A83B2C]',
    shadowColor: '#D96F5E',
  },
  {
    id: 'jim',
    letter: 'ج',
    letterNameAr: 'جِيم',
    letterNameEn: 'Jeem',
    wordAr: 'جَمَل',
    translit: 'Jamal',
    meaningEn: 'Camel',
    meaningAr: 'جمل',
    bgClass: 'bg-[#FFF0E0] hover:bg-[#FFE3C7]',
    borderClass: 'border-[#EAA86B]',
    textClass: 'text-[#9D5315]',
    shadowColor: '#D68D4A',
  },
  {
    id: 'shin',
    letter: 'ش',
    letterNameAr: 'شِين',
    letterNameEn: 'Sheen',
    wordAr: 'شَمْس',
    translit: 'Shams',
    meaningEn: 'Sun',
    meaningAr: 'شمس',
    bgClass: 'bg-[#FFF7D1] hover:bg-[#FFEFB0]',
    borderClass: 'border-[#E5C243]',
    textClass: 'text-[#8F6F04]',
    shadowColor: '#CEAA28',
  },
  {
    id: 'qaf',
    letter: 'ق',
    letterNameAr: 'قَاف',
    letterNameEn: 'Qaaf',
    wordAr: 'قَمَر',
    translit: 'Qamar',
    meaningEn: 'Moon',
    meaningAr: 'قمر',
    bgClass: 'bg-[#ECEEF8] hover:bg-[#DDE1F3]',
    borderClass: 'border-[#8D9AD0]',
    textClass: 'text-[#2C3E7A]',
    shadowColor: '#6D7CB8',
  },
  {
    id: 'nun',
    letter: 'ن',
    letterNameAr: 'نُون',
    letterNameEn: 'Noon',
    wordAr: 'نَجْمَة',
    translit: 'Najma',
    meaningEn: 'Star',
    meaningAr: 'نجمة',
    bgClass: 'bg-[#F3ECFB] hover:bg-[#E7DBF7]',
    borderClass: 'border-[#B292DC]',
    textClass: 'text-[#5A3A86]',
    shadowColor: '#9673C4',
  },
];

function speakArabicPhrase(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ar-SA';
    utter.rate = 0.78;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech synthesis restrictions
  }
}

export function ArabicLetterPlayground() {
  const { lang } = useI18n();
  const [active, setActive] = useState<LetterTile>(KIDS_LETTERS[0]);
  const [bounceKey, setBounceKey] = useState(0);

  const handleSelect = (tile: LetterTile) => {
    setActive(tile);
    setBounceKey((k) => k + 1);
    speakArabicPhrase(`${tile.letterNameAr}. ${tile.wordAr}`);
  };

  return (
    <section
      aria-label={lang === 'ar' ? 'العب مع الحروف العربية' : 'Play with Arabic Letters'}
      className="relative py-14 sm:py-16 bg-[#FFF9EB] gaa-kids-dots border-b border-academy-border overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9F680A]">
              <Sparkles className="w-4 h-4 text-[#E5A024]" />
              <span>{lang === 'ar' ? 'تجربة تفاعلية للأطفال' : 'Try it now — interactive for kids'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-academy-navy tracking-tight">
              {lang === 'ar'
                ? 'اضغط على أي حرف واستمع إلى صوته مع صديقك!'
                : 'Tap any Arabic letter to hear it with your Dhad buddy!'}
            </h2>
          </div>

          {/* Active Mascot Speech Stage */}
          <div className="flex items-center gap-4 bg-white border-2 border-[#EFE4C8] rounded-[26px] p-3.5 pe-5 shadow-[0_8px_24px_rgba(20,36,58,0.06)] shrink-0">
            <DhadMascot key={bounceKey} size="lg" variant="celebrate" className="w-20 h-20 sm:w-24 sm:h-24 gaa-pop-once" />
            <div className="min-w-0 space-y-1">
              <div className="flex items-baseline gap-2.5">
                <span className={`font-arabic-content text-4xl sm:text-5xl font-bold leading-none ${active.textClass}`}>
                  {active.letter}
                </span>
                <span className="font-arabic-content text-2xl font-bold text-academy-navy">
                  {active.wordAr}
                </span>
              </div>
              <div className="text-xs sm:text-sm text-academy-muted">
                <span className="font-semibold text-academy-navy">{active.letterNameAr}</span>
                {' · '}
                <span>{lang === 'ar' ? active.meaningAr : `${active.translit} (${active.meaningEn})`}</span>
              </div>
              <button
                type="button"
                onClick={() => handleSelect(active)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-academy-emerald hover:text-academy-emerald-hover cursor-pointer pt-0.5"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'استمع مرة أخرى' : 'Hear it again'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Plump Toy-Style Letter Tiles */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 sm:gap-4">
          {KIDS_LETTERS.map((tile) => {
            const isSelected = active.id === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleSelect(tile)}
                style={{
                  boxShadow: isSelected
                    ? `0 2px 0 ${tile.shadowColor}`
                    : `0 5px 0 ${tile.shadowColor}`,
                }}
                className={`group rounded-[22px] border-2 ${tile.bgClass} ${tile.borderClass} aspect-square flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all duration-150 ${
                  isSelected ? 'translate-y-[3px] ring-2 ring-academy-navy/15' : 'hover:-translate-y-0.5 active:translate-y-[3px]'
                }`}
                aria-label={`${tile.letterNameEn} - ${tile.meaningEn}`}
              >
                <span
                  className={`font-arabic-content text-3xl sm:text-4xl font-bold leading-none ${tile.textClass} transition-transform duration-150 group-hover:scale-110`}
                >
                  {tile.letter}
                </span>
                <span className="text-[10px] sm:text-[11px] font-semibold text-academy-muted truncate max-w-[90%]">
                  {lang === 'ar' ? tile.wordAr : tile.meaningEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
