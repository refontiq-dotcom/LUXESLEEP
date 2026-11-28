import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, Sparkles } from 'lucide-react';
import Product3D, { type ProductAnimState } from '../components/Product3D';

gsap.registerPlugin(ScrollTrigger);

/**
 * ============================================================
 *  SECTION IMMERSIVE 3D — PROTOCOLE EARBUDDIES (STICKY + SCRUB)
 * ------------------------------------------------------------
 *  Reproduction fidèle du mécanisme du site de référence :
 *  le visuel produit est épinglé (position: sticky) et
 *  accompagné par le visiteur pendant le défilement de
 *  plusieurs étapes, ses transformations 3D (rotation,
 *  translation, échelle) étant pilotées par GSAP ScrollTrigger
 *  en scrub (réversible naturellement à la remontée).
 *
 *  ⚠️ VISUEL PROVISOIRE : le modèle 3D est un placeholder
 *  générique (composant Product3D). Les textes restent ceux
 *  du protège-matelas LUXESLEEP. Pour le produit réel :
 *  remplacer uniquement buildEarbudsModel() dans
 *  web/src/components/Product3D.tsx — ce pilotage au scroll
 *  (interface anim + timeline) reste tel quel.
 * ============================================================
 */
export default function ProductShowcase3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageA = useRef<HTMLDivElement>(null);
  const stageB = useRef<HTMLDivElement>(null);
  const stageC = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // État 3D partagé, piloté image par image par le scroll (aucun re-render React)
  const anim = useRef<ProductAnimState>({ rotX: 0.1, rotY: -0.5, rotZ: 0, scale: 1, x: 0, y: 0 });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !stageA.current || !stageB.current || !stageC.current || !hintRef.current || !barRef.current) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const amp = mobile ? 0.5 : 1;

    if (reduced) {
      // Retombée statique : première étape lisible, modèle figé (rotation d'attente déjà désactivée côté 3D)
      gsap.set(stageA.current, { opacity: 1, y: 0 });
      return;
    }

    const s = anim.current;
    const ctx = gsap.context(() => {
      const seg = 0.55; // durée d'un segment — la timeline complète s'étire sur toute la section

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8, // lissé + parfaitement réversible à la remontée
        },
      });

      // ---- 1. Produit 3D : 3 phases de rotation / translation / échelle ----
      tl.to(
        s,
        {
          rotY: -0.5 + 1.5 * amp,
          x: 0.9 * amp,
          y: 0.2 * amp,
          scale: 1 + 0.18 * amp,
          rotX: 0.05,
          rotZ: 0.06 * amp,
          ease: 'power1.inOut',
        },
        0
      )
        .to(
          s,
          {
            rotY: -0.5 + 3.0 * amp,
            x: -0.65 * amp,
            y: -0.22 * amp,
            scale: 1 - 0.14 * amp,
            rotX: -0.07,
            rotZ: -0.06 * amp,
            ease: 'power1.inOut',
          },
          seg
        )
        .to(
          s,
          {
            rotY: -0.5 + 4.4 * amp,
            x: 0,
            y: 0,
            scale: 1 + 0.08 * amp,
            rotX: 0.02,
            rotZ: 0,
            ease: 'power1.inOut',
          },
          seg * 2
        );

      // ---- 2. Étapes de texte : apparition / sortie synchronisées ----
      const A = stageA.current;
      const B = stageB.current;
      const C = stageC.current;
      tl.fromTo(A, { opacity: 0, y: 50 * amp }, { opacity: 1, y: 0, ease: 'power1.out' }, 0)
        .to(A, { opacity: 0, y: -35 * amp, ease: 'power1.in' }, 0.55)
        .fromTo(B, { opacity: 0, y: 50 * amp }, { opacity: 1, y: 0, ease: 'power1.out' }, 0.65)
        .to(B, { opacity: 0, y: -35 * amp, ease: 'power1.in' }, 1.2)
        .fromTo(C, { opacity: 0, y: 50 * amp }, { opacity: 1, y: 0, ease: 'power1.out' }, 1.35);
      // C reste visible jusqu'à la fin : la scène épinglée se libère naturellement

      // ---- 3. Indice "défiler" et barre de progression ----
      tl.to(hintRef.current, { opacity: 0, ease: 'none' }, 0.1);
      gsap.set(barRef.current, { scaleX: 0, transformOrigin: 'left center' });
      tl.to(barRef.current, { scaleX: 1, ease: 'none' }, 0);
    }, section);

    return () => ctx.revert();
  }, []);

  const stageClass =
    'absolute z-10 opacity-0 max-w-xs sm:max-w-md pointer-events-none bottom-24 lg:bottom-auto';

  return (
    <section ref={sectionRef} id="specs" className="relative h-[360vh] md:h-[420vh]">
      <div className="sticky top-0 h-screen overflow-hidden bg-gradient-to-b from-white via-slate-50 to-blue-50/70">
        {/* Halo décoratif (univers chambre élégante) */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[70vw] h-[70vw] max-w-[700px] max-h-[700px] bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

        {/* CANVAS 3D ÉPINGLÉ — le produit accompagne le visiteur */}
        <div className="absolute inset-0 z-0">
          <Product3D anim={anim} className="w-full h-full" />
        </div>

        {/* Identification claire du visuel provisoire */}
        <div className="absolute top-24 left-4 sm:left-6 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-sm">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Visuel 3D provisoire — à remplacer par le protège-matelas réel
        </div>

        {/* Barre de progression de la séquence immersive */}
        <div className="absolute top-24 right-4 sm:right-6 z-20 w-28 sm:w-44">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 text-right">
            Exploration
          </div>
          <div className="h-1 rounded-full bg-slate-200 overflow-hidden">
            <div ref={barRef} className="h-full w-full rounded-full bg-blue-900 origin-left" />
          </div>
        </div>

        {/* ÉTAPE 1 — Imperméabilité */}
        <div ref={stageA} className={`${stageClass} left-4 sm:left-6 lg:left-20 lg:top-[24%]`}>
          <span className="inline-flex items-center gap-1.5 text-blue-600 text-[11px] font-extrabold uppercase tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5" /> 01 — Membrane TPU
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-blue-950 tracking-tight mb-3">
            Imperméable à 100%, prouvé
          </h3>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            La membrane microporeuse bloque chaque liquide et laisse la chaleur s'échapper :
            un matelas intact, des nuits sèches, zéro sensation de film plastique.
          </p>
        </div>

        {/* ÉTAPE 2 — Silence & confort */}
        <div ref={stageB} className={`${stageClass} right-4 sm:right-6 lg:right-20 lg:top-[24%] lg:text-right`}>
          <span className="inline-flex items-center gap-1.5 text-blue-600 text-[11px] font-extrabold uppercase tracking-widest mb-3">
            02 — Microfibre Silencieuse
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-blue-950 tracking-tight mb-3">
            Le silence, enfin retrouvé
          </h3>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Aucun craquement, aucun froissement. La face supérieure en microfibre hypoallergénique
            épouse le matelas comme une seconde peau, lavable en machine sans perte de douceur.
          </p>
        </div>

        {/* ÉTAPE 3 — Ajustement */}
        <div ref={stageC} className={`${stageClass} left-4 sm:left-6 lg:left-20 lg:top-[24%]`}>
          <span className="inline-flex items-center gap-1.5 text-blue-600 text-[11px] font-extrabold uppercase tracking-widest mb-3">
            03 — Bonnets Extensibles
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-blue-950 tracking-tight mb-3">
            Un maintien qui ne bouge plus
          </h3>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Jusqu'à 30 cm de bonnets élastiques : le protège-matelas reste en place sur les
            matelas les plus épais et retrouve sa forme après chaque lavage.
          </p>
        </div>

        {/* Indice de défilement */}
        <div ref={hintRef} className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-slate-400">
          <span className="text-[10px] font-bold uppercase tracking-widest">Défilez pour explorer</span>
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
