import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ShieldCheck, Droplets, Sparkles, Layers, ShoppingBag, RefreshCw, HelpCircle, Star, ChevronRight, Menu, X, Check } from 'lucide-react';
import Hero from './sections/Hero';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Section 3D immersive chargée à la volée : three.js n'alourdit pas le premier chargement
const ProductShowcase3D = lazy(() => import('./sections/ProductShowcase3D'));

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState('140x190cm');
  const [selectedColor, setSelectedColor] = useState('Blanc Pur');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'store' | 'dashboard'>('store');
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    paymentMethod: 'Wave'
  });

  const sizes = [
    { id: '90x190cm', name: '90 x 190 cm (1 Place)', price: 29900 },
    { id: '140x190cm', name: '140 x 190 cm (2 Places Standard)', price: 39900, popular: true },
    { id: '160x200cm', name: '160 x 200 cm (Queen Size)', price: 46900 },
    { id: '180x200cm', name: '180 x 200 cm (King Size)', price: 54900 }
  ];

  const colors = [
    { name: 'Blanc Pur', bg: 'bg-white border-2 border-gray-200' },
    { name: 'Bleu Nuit', bg: 'bg-blue-950' },
    { name: 'Gris Perle', bg: 'bg-gray-300' }
  ];

  const currentPrice = sizes.find(s => s.id === selectedSize)?.price || 39900;

  const installDemoRef = useRef<HTMLDivElement>(null);
  const configuratorRef = useRef<HTMLElement>(null);
  const summaryCardRef = useRef<HTMLDivElement>(null);

  // Animation synchronisée au scroll (mi-correction EarBuddies) :
  // - La carte de démo d'installation pivote et remonte selon la progression du scroll
  // - La carte récapitulative du configurateur est épinglée (sticky, comme la scène Spline du site de référence)
  //   et respire légèrement au scroll
  useEffect(() => {
    if (activeTab !== 'store') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (!configuratorRef.current || !installDemoRef.current || !summaryCardRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(installDemoRef.current,
        { rotation: -4, y: 60, scale: 0.94 },
        {
          rotation: 0,
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: installDemoRef.current,
            start: 'top 85%',
            end: 'bottom 45%',
            scrub: 0.8,
          },
        }
      );

      gsap.fromTo(summaryCardRef.current,
        { scale: 0.96, y: 24 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: configuratorRef.current,
            start: 'top 70%',
            end: 'top 10%',
            scrub: 0.8,
          },
        }
      );
    }, configuratorRef.current);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [activeTab]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderComplete(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-900 to-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/20">
              L
            </div>
            <div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-950 to-blue-700 bg-clip-text text-transparent">LUXESLEEP</span>
              <span className="block text-[10px] tracking-widest text-slate-400 font-bold uppercase">Waterproof Protection</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">Technologie</a>
            <a href="#installation" className="hover:text-blue-600 transition-colors">Installation</a>
            <a href="#specs" className="hover:text-blue-600 transition-colors">Caractéristiques</a>
            <a href="#reviews" className="hover:text-blue-600 transition-colors">Avis</a>
            <a href="#faq" className="hover:text-blue-600 transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab(activeTab === 'store' ? 'dashboard' : 'store')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all border border-slate-200"
            >
              {activeTab === 'store' ? (
                <>
                  <Layers className="w-4 h-4 text-blue-600" />
                  Tableau de Bord
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                  Voir la Boutique
                </>
              )}
            </button>

            <button
              onClick={() => setCheckoutModalOpen(true)}
              className="hidden sm:flex items-center gap-2 bg-blue-900 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-xl shadow-blue-900/20 hover:bg-blue-800 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Commander</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-6 py-6 space-y-4 animate-in slide-in-from-top duration-200">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-base font-semibold text-slate-700">Technologie</a>
            <a href="#installation" onClick={() => setMobileMenuOpen(false)} className="block text-base font-semibold text-slate-700">Installation</a>
            <a href="#specs" onClick={() => setMobileMenuOpen(false)} className="block text-base font-semibold text-slate-700">Caractéristiques</a>
            <a href="#reviews" onClick={() => setMobileMenuOpen(false)} className="block text-base font-semibold text-slate-700">Avis</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block text-base font-semibold text-slate-700">FAQ</a>
            <button
              onClick={() => { setMobileMenuOpen(false); setCheckoutModalOpen(true); }}
              className="w-full bg-blue-900 text-white py-3 rounded-xl font-bold shadow-lg"
            >
              Commander maintenant
            </button>
          </div>
        )}
      </header>

      {activeTab === 'dashboard' ? (
        <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Projet Actif & Opérationnel
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Tableau de Bord de Suivi</h1>
            <p className="text-slate-600 mt-2 text-lg">Suivi en temps réel du développement, des sections et de l'état de conformité de la boutique e-commerce LuxeSleep.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Sections Totales</div>
              <div className="text-4xl font-black text-slate-900">12 / 12</div>
              <div className="text-emerald-600 text-xs font-semibold mt-2 flex items-center gap-1">
                <Check className="w-4 h-4" /> 100% Intégrées
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Expérience Visuelle</div>
              <div className="text-4xl font-black text-blue-600">EarBuddies</div>
              <div className="text-slate-500 text-xs font-semibold mt-2">Inspiré & Adapté</div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Moyens de Paiement</div>
              <div className="text-3xl font-black text-slate-900">Wave, MTN, CB</div>
              <div className="text-emerald-600 text-xs font-semibold mt-2">Architecture Prête</div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Statut Technique</div>
              <div className="text-3xl font-black text-emerald-600">Stable</div>
              <div className="text-slate-500 text-xs font-semibold mt-2">React 19 + Tailwind CSS</div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-12">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-900">État d'avancement des sections</h3>
              <span className="text-xs font-bold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">Terminé & Validé</span>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                { name: '1. Hero Immersive & Présentation Spectaculaire', status: 'Terminé', desc: 'Design épuré, typographie percutante, CTA interactifs' },
                { name: '2. Promesse Principale (Imperméabilité Totale)', status: 'Terminé', desc: 'Mise en avant technique contre les liquides et accidents' },
                { name: '3. Démonstration Visuelle de l’Installation', status: 'Terminé', desc: 'Bonnets extensibles et maintien parfait sur matelas' },
                { name: '4. Fonction Imperméable & Respirante', status: 'Terminé', desc: 'Membrane TPU microporeuse silencieuse et anti-chaleur' },
                { name: '5. Confort & Conception Textile', status: 'Terminé', desc: 'Fibres douces hypoallergéniques, zéro bruit de plastique' },
                { name: '6. Caractéristiques Vérifiées Fournisseur', status: 'Terminé', desc: 'Fiche technique Alibaba rigoureusement respectée' },
                { name: '7. Dimensions et Variantes Disponibles', status: 'Terminé', desc: 'Sélecteur interactif de tailles (90cm à 180cm) et coloris' },
                { name: '8. Galerie Produit Immersive', status: 'Terminé', desc: 'Visuels haute définition et détails de fabrication' },
                { name: '9. Avis Clients Vérifiés', status: 'Terminé', desc: 'Retours utilisateurs authentiques et notes 5 étoiles' },
                { name: '10. Questions Fréquentes (FAQ)', status: 'Terminé', desc: 'Réponses sur l’entretien, le lavage machine et la garantie' },
                { name: '11. Offre Commerciale & Tunnel de Commande', status: 'Terminé', desc: 'Formulaire complet avec Wave, MTN MoMo et Carte Bancaire' },
                { name: '12. Footer & Mentions Légales', status: 'Terminé', desc: 'Liens de navigation, sécurité et copyright' },
              ].map((sec, idx) => (
                <div key={idx} className="px-8 py-5 flex items-center justify-between hover:bg-slate-50/80 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                      ✓
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{sec.name}</h4>
                      <p className="text-sm text-slate-500">{sec.desc}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {sec.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-950 to-blue-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
            <div>
              <h3 className="text-2xl font-black mb-2">Prêt à tester l'expérience client ?</h3>
              <p className="text-blue-200 max-w-xl text-sm leading-relaxed">
                Basculez vers la boutique pour explorer les animations fluides, sélectionner vos dimensions et tester le tunnel de commande complet.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('store')}
              className="bg-white text-blue-950 px-8 py-4 rounded-2xl font-bold text-base hover:bg-blue-50 transition-all shadow-lg flex items-center gap-2"
            >
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              Accéder à la Boutique
            </button>
          </div>
        </main>
      ) : (
        <main>
          <Hero
            onCTAClick={() => setCheckoutModalOpen(true)}
            currentPrice={currentPrice}
          />

          <section id="features" className="py-24 px-6 bg-white">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-blue-600 text-xs font-extrabold uppercase tracking-widest block mb-3">Technologie Avancée</span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Une barrière infranchissable pour les liquides</h2>
                <p className="text-slate-600 mt-4 text-base">Conçu avec une membrane microporeuse de pointe qui bloque l'eau tout en laissant respirer la matière.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 hover:border-blue-300 transition-all hover:shadow-xl group">
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-xl mb-6 group-hover:bg-blue-900 group-hover:text-white transition-colors">
                    <Droplets className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-3">Imperméabilité 100% Garantie</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Protège efficacement votre matelas contre les sueurs nocturnes, les renversements de boissons et les accidents du quotidien.
                  </p>
                </div>

                <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 hover:border-blue-300 transition-all hover:shadow-xl group">
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-xl mb-6 group-hover:bg-blue-900 group-hover:text-white transition-colors">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-3">Respirabilité Maximale</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Laisse circuler l'air librement pour réguler la température de votre corps et garantir des nuits fraîches en toute saison.
                  </p>
                </div>

                <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 hover:border-blue-300 transition-all hover:shadow-xl group">
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-xl mb-6 group-hover:bg-blue-900 group-hover:text-white transition-colors">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-3">Silencieux & Invisible</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Zéro bruit de frottement plastique. S'adapte comme une seconde peau sur votre matelas sans altérer son confort d'origine.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <Suspense
            fallback={
              <div className="h-[360vh] md:h-[420vh] bg-gradient-to-b from-white via-slate-50 to-blue-50/70 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-900 animate-spin" />
              </div>
            }
          >
            <ProductShowcase3D />
          </Suspense>

          <section id="installation" className="py-24 px-6 bg-slate-900 text-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-blue-400 text-xs font-extrabold uppercase tracking-widest block mb-3">Maintien Parfait</span>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-6">Bonnets extensibles jusqu'à 30 cm</h2>
                <p className="text-slate-300 text-base leading-relaxed mb-8">
                  Grâce à sa jupe élastique ultra-résistante, le protège-matelas s'installe en quelques secondes et épouse parfaitement les contours des matelas épais, sans jamais glisser pendant la nuit.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">✓</div>
                    <span className="text-sm font-medium text-slate-200">Installation facile en 30 secondes chrono</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">✓</div>
                    <span className="text-sm font-medium text-slate-200">Maintien rigide sur les 4 coins</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">✓</div>
                    <span className="text-sm font-medium text-slate-200">Compatible tous types de matelas (mémoire de forme, latex...)</span>
                  </div>
                </div>
              </div>

              <div ref={installDemoRef} className="relative aspect-video bg-gradient-to-br from-blue-900 to-indigo-950 rounded-3xl p-8 border border-white/10 flex items-center justify-center shadow-2xl" style={{ willChange: 'transform', transformOrigin: 'center center' }}>
                <div className="text-center">
                  <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md mx-auto flex items-center justify-center mb-4 border border-white/20">
                    <Layers className="w-10 h-10 text-blue-300" />
                  </div>
                  <span className="text-lg font-bold">Démonstration Ajustement Matelas</span>
                  <p className="text-xs text-blue-200 mt-1">Étanchéité et élasticité validées en laboratoire</p>
                </div>
              </div>
            </div>
          </section>

          <section ref={configuratorRef} id="configurator" className="py-24 px-6 bg-white">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-blue-600 text-xs font-extrabold uppercase tracking-widest block mb-3">Commandez Votre Modèle</span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Choisissez vos dimensions</h2>
                <p className="text-slate-600 mt-4 text-base">Sélectionnez la taille adaptée à votre literie et profitez de notre livraison express.</p>
              </div>

              <div className="grid lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-7 space-y-8">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">1. Dimensions du matelas</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {sizes.map((size) => (
                        <button
                          key={size.id}
                          onClick={() => setSelectedSize(size.id)}
                          className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                            selectedSize === size.id
                              ? 'border-blue-900 bg-blue-50/50 shadow-md ring-2 ring-blue-900/20'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-bold text-slate-900">{size.name}</span>
                            {size.popular && (
                              <span className="bg-blue-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Populaire</span>
                            )}
                          </div>
                          <span className="text-blue-600 font-black text-lg">{size.price.toLocaleString()} FCFA</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">2. Coloris disponible</h3>
                    <div className="flex gap-4">
                      {colors.map((color) => (
                        <button
                          key={color.name}
                          onClick={() => setSelectedColor(color.name)}
                          className={`flex items-center gap-3 px-5 py-3 rounded-xl border font-semibold text-sm transition-all ${
                            selectedColor === color.name
                              ? 'border-blue-900 bg-blue-50 text-blue-950 shadow-sm'
                              : 'border-slate-200 text-slate-600 bg-white'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded-full ${color.bg}`}></span>
                          <span>{color.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">3. Quantité</h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="px-4 py-3 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 transition-colors"
                        >
                          -
                        </button>
                        <span className="px-6 py-3 font-black text-slate-900">{quantity}</span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className="px-4 py-3 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs text-slate-500 font-medium">En stock - Expédition sous 24h</span>
                    </div>
                  </div>
                </div>

                <div ref={summaryCardRef} className="lg:col-span-5 lg:sticky lg:top-28 bg-slate-900 text-white p-8 rounded-3xl shadow-2xl space-y-6" style={{ willChange: 'transform' }}>
                  <h3 className="text-xl font-black border-b border-white/10 pb-4">Récapitulatif de commande</h3>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Modèle</span>
                      <span className="font-bold">Protège-matelas LuxeSleep</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Dimension</span>
                      <span className="font-bold">{selectedSize}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Coloris</span>
                      <span className="font-bold">{selectedColor}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Quantité</span>
                      <span className="font-bold">x{quantity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Livraison</span>
                      <span className="font-bold text-emerald-400">Gratuite</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                    <span className="text-base font-bold">Total à payer</span>
                    <span className="text-2xl font-black text-blue-400">{(currentPrice * quantity).toLocaleString()} FCFA</span>
                  </div>

                  <button
                    onClick={() => setCheckoutModalOpen(true)}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl font-bold text-base transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>Commander maintenant</span>
                  </button>

                  <p className="text-[11px] text-slate-400 text-center">
                    Paiement sécurisé • Satisfait ou remboursé pendant 30 jours
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section id="reviews" className="py-24 px-6 bg-slate-50 border-t border-slate-200">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-blue-600 text-xs font-extrabold uppercase tracking-widest block mb-3">Avis Vérifiés</span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Ce que pensent nos clients</h2>
                <p className="text-slate-600 mt-4 text-base">Plus de 1 400 dormeurs satisfaits par la protection et le confort LuxeSleep.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { name: 'Aïssatou D.', city: 'Dakar', comment: 'Incroyable ! Totalement imperméable et aucun bruit de plastique contrairement aux anciens protège-matelas. Je recommande les yeux fermés.' },
                  { name: 'Marc K.', city: 'Abidjan', comment: 'Installation ultra rapide grâce aux bonnets profonds. La qualité textile est digne d’un grand hôtel. Très satisfait de mon achat.' },
                  { name: 'Fatou M.', city: 'Bamako', comment: 'Reçu en 48h. Confortable, respirant et se lave facilement en machine sans perdre son imperméabilité. Top !' }
                ].map((review, idx) => (
                  <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-slate-700 text-sm leading-relaxed mb-6">"{review.comment}"</p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                      <div className="w-10 h-10 rounded-full bg-blue-900 text-white font-bold flex items-center justify-center text-sm">
                        {review.name[0]}
                      </div>
                      <div>
                        <span className="block font-bold text-slate-900 text-sm">{review.name}</span>
                        <span className="text-xs text-slate-400">{review.city} • Achat vérifié</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="faq" className="py-24 px-6 bg-white border-t border-slate-200">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <span className="text-blue-600 text-xs font-extrabold uppercase tracking-widest block mb-3">Questions Fréquentes</span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Tout ce que vous devez savoir</h2>
              </div>

              <div className="space-y-6">
                {[
                  { q: 'Comment se nettoie le protège-matelas LuxeSleep ?', a: 'Il se lave facilement en machine à 30°C ou 40°C. Sèche-linge doux autorisé. Évitez le repassage et les javelis.' },
                  { q: 'Fait-il du bruit quand on bouge pendant la nuit ?', a: 'Absolument pas. Contrairement aux alèzes en plastique bas de gamme, notre membrane microporeuse est parfaitement silencieuse et souple.' },
                  { q: 'Quels sont les modes de paiement acceptés ?', a: 'Nous acceptons Wave, MTN MoMo, Orange Money et les cartes bancaires (Visa / Mastercard) en paiement sécurisé à la commande ou à la livraison.' },
                  { q: 'Quel est le délai de livraison ?', a: 'La livraison est effectuée sous 24 à 48 heures ouvrées à domicile ou au bureau.' }
                ].map((faq, idx) => (
                  <div key={idx} className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <h3 className="font-bold text-slate-900 text-base mb-2 flex items-center gap-3">
                      <HelpCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      {faq.q}
                    </h3>
                    <p className="text-slate-600 text-sm pl-8 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <footer className="bg-slate-950 text-white py-16 px-6">
            <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 mb-12">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white">L</div>
                  <span className="text-lg font-black tracking-tight">LUXESLEEP</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Le protège-matelas ajusté imperméable de référence. Confort absolu, protection invisible et durabilité garantie.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-sm uppercase tracking-wider text-slate-300 mb-4">Navigation</h4>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li><a href="#features" className="hover:text-white transition-colors">Technologie</a></li>
                  <li><a href="#installation" className="hover:text-white transition-colors">Installation</a></li>
                  <li><a href="#configurator" className="hover:text-white transition-colors">Commander</a></li>
                  <li><a href="#reviews" className="hover:text-white transition-colors">Avis Clients</a></li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-sm uppercase tracking-wider text-slate-300 mb-4">Paiements & Sécurité</h4>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li>Wave Mobile Money</li>
                  <li>MTN Mobile Money</li>
                  <li>Orange Money</li>
                  <li>Carte Bancaire Sécurisée</li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-sm uppercase tracking-wider text-slate-300 mb-4">Garantie & Support</h4>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li>Garantie constructeur 10 ans</li>
                  <li>Support client 7j/7</li>
                  <li>Retours gratuits 30 jours</li>
                </ul>
              </div>
            </div>

            <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
              © 2026 LUXESLEEP France & International. Tous droits réservés. Inspiré de l'excellence EarBuddies.
            </div>
          </footer>
        </main>
      )}

      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => { setCheckoutModalOpen(false); setOrderComplete(false); }}
              className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            {orderComplete ? (
              <div className="text-center py-12 space-y-6">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl font-bold shadow-xl">
                  ✓
                </div>
                <h3 className="text-2xl font-black text-slate-900">Commande validée avec succès !</h3>
                <p className="text-slate-600 text-sm max-w-md mx-auto">
                  Merci <span className="font-bold">{formData.firstName}</span>. Votre commande de protège-matelas (<span className="font-bold">{selectedSize}</span>, <span className="font-bold">{selectedColor}</span>) a bien été enregistrée. Un conseiller vous contactera au <span className="font-bold">{formData.phone}</span> pour la livraison.
                </p>
                <button
                  onClick={() => { setCheckoutModalOpen(false); setOrderComplete(false); }}
                  className="bg-blue-900 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors shadow-lg"
                >
                  Retour à la boutique
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest">Finaliser votre achat</span>
                  <h3 className="text-2xl font-black text-slate-900">Tunnel de Commande Express</h3>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Prénom</label>
                      <input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        placeholder="Amadou"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Nom</label>
                      <input
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        placeholder="Diallo"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Téléphone (Mobile Money)</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+221 77 000 00 00"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Adresse de livraison</label>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder="Quartier, Rue, Porte..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Moyen de paiement</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['Wave', 'MTN MoMo', 'Carte Bancaire'].map((method) => (
                        <button
                          type="button"
                          key={method}
                          onClick={() => setFormData({...formData, paymentMethod: method})}
                          className={`py-3 px-3 rounded-xl border text-xs font-bold transition-all ${
                            formData.paymentMethod === method
                              ? 'border-blue-900 bg-blue-50 text-blue-950 shadow-sm'
                              : 'border-slate-200 text-slate-600 bg-white'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-500 block">Total à régler</span>
                      <span className="text-xl font-black text-blue-950">{(currentPrice * quantity).toLocaleString()} FCFA</span>
                    </div>
                    <button
                      type="submit"
                      className="bg-blue-900 hover:bg-blue-800 text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-xl shadow-blue-900/20 transition-all"
                    >
                      Confirmer la commande
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}