import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Map as MapIcon, 
  ChevronRight, 
  RotateCcw, 
  Volume2, 
  Star, 
  XCircle,
  CheckCircle2,
  Lock,
  Gamepad2,
  GraduationCap,
  Sparkles,
  Sword,
  Target,
  Hash
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Data ---

const SER_ESTAR_QUESTIONS = [
  { q: "Yo ___ estudiante.", a: "soy", type: "ser", reason: "Identity/Profession" },
  { q: "Madrid ___ en España.", a: "está", type: "estar", reason: "Location" },
  { q: "La sopa ___ fría.", a: "está", type: "estar", reason: "Current condition" },
  { q: "Ellos ___ mis amigos.", a: "son", type: "ser", reason: "Relationship" },
  { q: "___ las tres de la tarde.", a: "Son", type: "ser", reason: "Time" },
  { q: "Mi madre ___ enferma hoy.", a: "está", type: "estar", reason: "Health/Temporary state" },
  { q: "El coche ___ azul.", a: "es", type: "ser", reason: "Characteristic" },
  { q: "Nosotros ___ en la playa.", a: "estamos", type: "estar", reason: "Location" },
  { q: "Tú ___ muy inteligente.", a: "eres", type: "ser", reason: "Characteristic" },
  { q: "¿Dónde ___ las llaves?", a: "están", type: "estar", reason: "Location" },
  { q: "Mañana ___ lunes.", a: "es", type: "ser", reason: "Date" },
  { q: "El libro ___ de madera.", a: "es", type: "ser", reason: "Material" },
  { q: "Mi perro ___ durmiendo.", a: "está", type: "estar", reason: "Action in progress" },
  { q: "La fiesta ___ en mi casa.", a: "es", type: "ser", reason: "Event location/occurrence" },
  { q: "Vosotros ___ de Argentina.", a: "sois", type: "ser", reason: "Origin" },
  { q: "Ella ___ contenta ahora.", a: "está", type: "estar", reason: "Emotion" },
  { q: "La mesa ___ abierta.", a: "está", type: "estar", reason: "Result of an action" },
  { q: "___ necesario estudiar.", a: "Es", type: "ser", reason: "Generalization" },
  { q: "Su abuelo ___ muerto.", a: "está", type: "estar", reason: "State (dead/alive are estar in Spanish)" },
  { q: "Nosotros ___ humanos.", a: "somos", type: "ser", reason: "Essential nature" }
];

const VOCAB_QUESTS = [
  { es: "Manzana", en: "Apple", hy: "Խնձոր" },
  { es: "Cielo", en: "Sky", hy: "Երկինք" },
  { es: "Fuego", en: "Fire", hy: "Կրակ" },
  { es: "Tierra", en: "Earth", hy: "Երկիր" },
  { es: "Amistad", en: "Friendship", hy: "Ընկերություն" },
  { es: "Libertad", en: "Freedom", hy: "Ազատություն" },
  { es: "Esfuerzo", en: "Effort", hy: "Ջանք" },
  { es: "Camino", en: "Way/Path", hy: "Ճանապարհ" },
  { es: "Estrella", en: "Star", hy: "Աստղ" },
  { es: "Bosque", en: "Forest", hy: "Անտառ" }
];

const NUMBERS = [
  { val: 1, es: "Uno" },
  { val: 10, es: "Diez" },
  { val: 15, es: "Quince" },
  { val: 20, es: "Veinte" },
  { val: 30, es: "Treinta" },
  { val: 50, es: "Cincuenta" },
  { val: 75, es: "Setenta y cinco" },
  { val: 100, es: "Cien" },
  { val: 500, es: "Quinientos" },
  { val: 1000, es: "Mil" }
];

// --- Components ---

const speak = (text: string) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }
};

export default function SpanishAdventureHub() {
  const [activeGame, setActiveGame] = useState<'lobby' | 'ser-estar' | 'vocab' | 'numbers'>('lobby');
  const [levelProgress, setLevelProgress] = useState({ ser: 0, vocab: 0, numbers: 0 });
  const [score, setScore] = useState(0);

  // Game States
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [vocabOptions, setVocabOptions] = useState<string[]>([]);
  const [numberGoal, setNumberGoal] = useState<typeof NUMBERS[0] | null>(null);

  // Lobby Component
  const Lobby = () => (
    <div className="space-y-12 py-10">
      <div className="text-center space-y-4">
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-none">
          Academia de <br /><span className="text-amber-500">Aventuras</span>
        </h1>
        <p className="text-stone-500 font-bold italic uppercase tracking-widest text-sm">Վարպետացե՛ք իսպաներենում արկածների միջոցով</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GameCard 
          icon={<Sword className="text-red-500" />}
          title="El Laberinto de Ser y Estar"
          desc="20 մարտահրավեր բայերի ճիշտ օգտագործման համար"
          progress={levelProgress.ser}
          total={20}
          onClick={() => { setActiveGame('ser-estar'); setCurrentQuestionIdx(0); }}
        />
        <GameCard 
          icon={<Target className="text-blue-500" />}
          title="Caza de Palabras"
          desc="Թարգմանե՛ք բառերը և ընդարձակե՛ք բառապաշարը"
          progress={levelProgress.vocab}
          total={VOCAB_QUESTS.length}
          onClick={() => { setActiveGame('vocab'); startVocabRound(0); }}
        />
        <GameCard 
          icon={<Hash className="text-emerald-500" />}
          title="El Tesoro de los Números"
          desc="Գտե՛ք ճիշտ թվերը և լսե՛ք դրանց արտասանությունը"
          progress={levelProgress.numbers}
          total={NUMBERS.length}
          onClick={() => { setActiveGame('numbers'); startNumberRound(0); }}
        />
      </div>
    </div>
  );

  const GameCard = ({ icon, title, desc, progress, total, onClick }: any) => (
    <motion.button 
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-stone-900 border-4 border-stone-800 p-8 rounded-[40px] text-left space-y-6 hover:border-amber-500/30 transition-all relative overflow-hidden group shadow-2xl"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rotate-45 translate-x-16 translate-y--16 group-hover:scale-110 transition-transform" />
      <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center shadow-inner">
        {icon}
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-black italic tracking-tight uppercase leading-tight">{title}</h3>
        <p className="text-stone-500 text-xs font-bold leading-relaxed">{desc}</p>
      </div>
      <div className="space-y-3">
        <div className="w-full h-2 bg-stone-800 rounded-full overflow-hidden">
          <div className="h-full bg-amber-500 transition-all duration-1000" style={{ width: `${(progress/total)*100}%` }} />
        </div>
        <p className="text-right text-[10px] font-black uppercase text-amber-500">{progress}/{total} Completed</p>
      </div>
    </motion.button>
  );

  // --- Ser vs Estar Logic ---

  const handleSerEstarAnswer = (answer: string) => {
    if (feedback !== 'none') return;
    const isCorrect = answer.toLowerCase() === SER_ESTAR_QUESTIONS[currentQuestionIdx].a.toLowerCase();
    
    if (isCorrect) {
      setFeedback('correct');
      setScore(s => s + 50);
      speak(SER_ESTAR_QUESTIONS[currentQuestionIdx].q.replace('___', answer));
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
      setTimeout(() => {
        if (currentQuestionIdx < 19) {
          setCurrentQuestionIdx(prev => prev + 1);
          setLevelProgress(p => ({ ...p, ser: Math.max(p.ser, currentQuestionIdx + 1) }));
          setFeedback('none');
        } else {
          setActiveGame('lobby');
          setLevelProgress(p => ({ ...p, ser: 20 }));
        }
      }, 1500);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback('none'), 1000);
    }
  };

  // --- Vocab Logic ---

  const startVocabRound = (idx: number) => {
    setCurrentQuestionIdx(idx);
    const correct = VOCAB_QUESTS[idx].hy;
    const others = VOCAB_QUESTS.filter(v => v.hy !== correct).sort(() => 0.5 - Math.random()).slice(0, 3).map(v => v.hy);
    setVocabOptions([correct, ...others].sort(() => 0.5 - Math.random()));
    setFeedback('none');
  };

  const handleVocabAnswer = (answer: string) => {
    if (feedback !== 'none') return;
    const isCorrect = answer === VOCAB_QUESTS[currentQuestionIdx].hy;
    if (isCorrect) {
      setFeedback('correct');
      setScore(s => s + 30);
      speak(VOCAB_QUESTS[currentQuestionIdx].es);
      setTimeout(() => {
        if (currentQuestionIdx < VOCAB_QUESTS.length - 1) {
          startVocabRound(currentQuestionIdx + 1);
          setLevelProgress(p => ({ ...p, vocab: Math.max(p.vocab, currentQuestionIdx + 1) }));
        } else {
          setActiveGame('lobby');
          setLevelProgress(p => ({ ...p, vocab: VOCAB_QUESTS.length }));
        }
      }, 1200);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback('none'), 800);
    }
  };

  // --- Numbers Logic ---

  const startNumberRound = (idx: number) => {
    setCurrentQuestionIdx(idx);
    setNumberGoal(NUMBERS[idx]);
    setFeedback('none');
  };

  const handleNumberAnswer = (val: number) => {
    if (feedback !== 'none') return;
    if (val === numberGoal?.val) {
      setFeedback('correct');
      setScore(s => s + 20);
      if (numberGoal) speak(numberGoal.es);
      setTimeout(() => {
        if (currentQuestionIdx < NUMBERS.length - 1) {
          startNumberRound(currentQuestionIdx + 1);
          setLevelProgress(p => ({ ...p, numbers: Math.max(p.numbers, currentQuestionIdx + 1) }));
        } else {
          setActiveGame('lobby');
          setLevelProgress(p => ({ ...p, numbers: NUMBERS.length }));
        }
      }, 1000);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback('none'), 600);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-stone-100 flex flex-col font-sans selection:bg-amber-500/30 overflow-x-hidden">
      
      {/* HUD */}
      <nav className="sticky top-0 z-50 bg-black/50 backdrop-blur-2xl border-b border-stone-800/50 px-6 py-4 flex justify-between items-center">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center font-black italic shadow-lg">E</div>
            <p className="text-xl font-black italic leading-none">ACADEMIA</p>
         </div>
         <div className="flex gap-4 items-center">
            <div className="bg-stone-900 border border-white/5 py-2 px-6 rounded-full flex items-center gap-3">
               <Trophy size={16} className="text-amber-500" />
               <p className="text-lg font-black italic text-stone-300">{score}</p>
            </div>
            {activeGame !== 'lobby' && (
              <button 
                onClick={() => setActiveGame('lobby')}
                className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center hover:bg-stone-700 transition-colors"
              >
                <MapIcon size={20} />
              </button>
            )}
         </div>
      </nav>

      <main className="flex-1 max-w-6xl mx-auto w-full p-6">
        <AnimatePresence mode="wait">
          {activeGame === 'lobby' && (
            <motion.div key="lobby" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
              <Lobby />
            </motion.div>
          )}

          {activeGame === 'ser-estar' && (
            <motion.div key="ser-estar" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="h-full flex flex-col items-center justify-center py-12 gap-12">
               <div className="text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-[10px] font-black uppercase tracking-widest text-red-500">
                    Challenge {currentQuestionIdx + 1}/20
                  </div>
                  <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-none max-w-3xl">
                    {SER_ESTAR_QUESTIONS[currentQuestionIdx].q.split('___')[0]}
                    <span className="text-amber-500 px-4 underline decoration-stone-800">___</span>
                    {SER_ESTAR_QUESTIONS[currentQuestionIdx].q.split('___')[1]}
                  </h2>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-xl">
                  {["soy", "son", "es", "somos", "sois", "eres", "está", "están", "estoy", "estamos", "estáis", "estás"].filter(opt => {
                    // Show valid options for the current question to narrow down
                    const correctA = SER_ESTAR_QUESTIONS[currentQuestionIdx].a.toLowerCase();
                    const isCorrectGroup = (correctA.startsWith('s') && opt.startsWith('s')) || (correctA.startsWith('e') && opt.startsWith('e'));
                    return isCorrectGroup;
                  }).map((opt) => (
                    <motion.button
                      key={opt}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSerEstarAnswer(opt)}
                      className={`py-8 rounded-[40px] border-4 font-black text-3xl uppercase italic tracking-tighter transition-all ${
                        feedback === 'correct' && opt === SER_ESTAR_QUESTIONS[currentQuestionIdx].a.toLowerCase() 
                          ? 'bg-emerald-600 border-white scale-110 shadow-2xl z-20' 
                          : feedback === 'wrong' && opt.startsWith(SER_ESTAR_QUESTIONS[currentQuestionIdx].a[0]) // visual hint
                          ? 'bg-stone-900 border-stone-800'
                          : 'bg-stone-900 border-white/5 hover:border-white/20'
                      }`}
                    >
                      {opt}
                    </motion.button>
                  ))}
               </div>

               {feedback === 'correct' && (
                 <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-emerald-500 font-bold italic uppercase tracking-widest text-sm">
                   Perfect! {SER_ESTAR_QUESTIONS[currentQuestionIdx].reason}
                 </motion.p>
               )}
            </motion.div>
          )}

          {activeGame === 'vocab' && (
            <motion.div key="vocab" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="h-full flex flex-col items-center justify-center py-12 gap-12 text-center">
              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase text-stone-600 tracking-[0.4em]">Ancient Word</p>
                <h2 className="text-8xl md:text-9xl font-black italic tracking-tighter uppercase text-amber-500">
                  {VOCAB_QUESTS[currentQuestionIdx].es}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
                 {vocabOptions.map((opt) => (
                   <motion.button
                     key={opt}
                     whileHover={{ scale: 1.03 }}
                     onClick={() => handleVocabAnswer(opt)}
                     className={`p-10 rounded-[50px] border-4 font-black text-xl uppercase italic tracking-tighter transition-all ${
                       feedback === 'correct' && opt === VOCAB_QUESTS[currentQuestionIdx].hy
                        ? 'bg-emerald-600 border-white text-white'
                        : 'bg-stone-900 border-white/5 hover:bg-stone-800 hover:border-blue-500/30'
                     }`}
                   >
                     {opt}
                   </motion.button>
                 ))}
              </div>
            </motion.div>
          )}

          {activeGame === 'numbers' && (
            <motion.div key="numbers" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} className="h-full flex flex-col items-center justify-center py-12 gap-10 text-center">
                <div className="bg-stone-900 p-12 rounded-[60px] border border-white/5 shadow-inner">
                   <p className="text-xs font-black uppercase text-stone-500 mb-6 tracking-widest">Find this number</p>
                   <h2 className="text-9xl font-black italic tracking-tighter text-amber-600 underline">?</h2>
                   <button 
                    onClick={() => speak(numberGoal?.es || "")}
                    className="mt-10 flex items-center gap-2 px-6 py-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors text-xs font-bold uppercase tracking-widest"
                   >
                     <Volume2 size={16} /> Play Audio
                   </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                   {NUMBERS.sort(() => 0.5 - Math.random()).map((num) => (
                     <motion.button
                       key={num.val}
                       whileHover={{ y: -5 }}
                       onClick={() => handleNumberAnswer(num.val)}
                       className={`w-24 h-24 rounded-3xl border-4 font-black text-3xl italic transition-all ${
                         feedback === 'correct' && num.val === numberGoal?.val
                          ? 'bg-emerald-600 border-white text-white rotate-12 scale-110 shadow-2xl'
                          : 'bg-stone-900 border-white/5 text-stone-500 hover:text-white hover:border-emerald-500/30'
                       }`}
                     >
                       {num.val}
                     </motion.button>
                   ))}
                </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Ambient Element */}
      <div className="fixed bottom-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 via-amber-500 to-blue-600 opacity-20 pointer-events-none" />
    </div>
  );
}
