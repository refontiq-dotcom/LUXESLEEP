import { useEffect, useRef } from 'react';
import { ShieldCheck, Droplets, Sparkles, Check, ChevronRight, Star, ShoppingBag } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onCTAClick: () => void;
  currentPrice: number;
}

export default function Hero({ onCTAClick, currentPrice }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Parallax du produit synchronisé au scroll (EarBuddies : le visuel bouge dès la sortie du hero)
  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    if (!section || !card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Amplitude réduite sur mobile pour préserver l'expérience sans surcharge
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      const amp = mobile ? 0.5 : 1;

      // Le produit monte, s'incline et grandit légèrement pendant que le hero défile vers le haut
      gsap.to(card, {
        y: -70 * amp,
        scale: 1 + 0.05 * amp,
        rotation: 4 * amp,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom 30%',
          scrub: 0.6,
        },
      });
      // Le texte s'estompe en contrepoint
      const copy = section.querySelector<HTMLElement>('.hero-copy');
      if (copy) {
        gsap.to(copy, {
          y: -30 * amp,
          opacity: 0.3,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '75% 40%',
            scrub: 0.6,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="pt-32 pb-20 px-6 bg-gradient-to-b from-white via-slate-50 to-white relative overflow-hidden">
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
        <div className="hero-copy lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-blue-600" />
            Inspiré de l'excellence EarBuddies
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-blue-950 leading-[1.08]">
            Le Sommeil Absolu, <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Imperméable & Invisible.</span>
          </h1>

          <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
            Protège-matelas ajusté haut de gamme. Protection totale contre les liquides, respirabilité exceptionnelle et confort soyeux sans le moindre bruit de plastique.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={onCTAClick}
              className="bg-blue-900 text-white px-8 py-4 rounded-2xl font-bold text-base shadow-xl shadow-blue-900/20 hover:bg-blue-800 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-3"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Commander ({currentPrice.toLocaleString()} FCFA)</span>
            </button>

            <a
              href="#features"
              className="border-2 border-slate-200 text-slate-700 px-8 py-4 rounded-2xl font-bold text-base hover:border-blue-900 hover:text-blue-900 transition-all flex items-center gap-2"
            >
              <span>Découvrir la technologie</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80">
            <div className="flex items-center gap-2 text-slate-700 font-semibold text-xs sm:text-sm">
              <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span>Garantie 10 Ans</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-semibold text-xs sm:text-sm">
              <Droplets className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span>100% Imperméable</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-semibold text-xs sm:text-sm">
              <Check className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span>Lavable en Machine</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative">
          <div
            ref={cardRef}
            className="relative aspect-[4/5] bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 rounded-[2.5rem] p-8 shadow-2xl flex flex-col justify-between overflow-hidden group"
          >
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-500/20 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-700"></div>

            <div className="relative z-10 flex justify-between items-start">
              <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider border border-white/10">
                Édition Limitée
              </span>
              <div className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>4.9 / 5 (1,420 avis)</span>
              </div>
            </div>

            <div className="relative z-10 my-auto py-12 flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center mb-6 shadow-2xl group-hover:rotate-6 transition-transform duration-500">
                <ShieldCheck className="w-16 h-16 text-blue-300" />
              </div>
              <h3 className="text-2xl font-black text-white mb-2">Waterproof Fitted Protector</h3>
              <p className="text-blue-200 text-sm max-w-xs">Protection invisible, douceur suprême et maintien impeccable sur tous les matelas.</p>
            </div>

            <div className="relative z-10 bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/10 flex items-center justify-between">
              <div>
                <span className="block text-xs text-blue-200 uppercase font-semibold">Prix standard</span>
                <span className="text-xl font-black text-white">{currentPrice.toLocaleString()} FCFA</span>
              </div>
              <button
                onClick={onCTAClick}
                className="bg-white text-blue-950 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-blue-50 transition-colors shadow-lg"
              >
                Sélectionner
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
