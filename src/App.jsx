import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Calendar, MapPin, Snowflake, Heart, Wind, ArrowDown, Feather, Info, Volume2, Music, X, Download } from 'lucide-react';

const App = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [toastMessage, setToastMessage] = useState(null);
  const [isToastGold, setIsToastGold] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMusicHint, setShowMusicHint] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- DONNÉES PHOTOS (Placeholders) ---
  // Remplacez les URLs par vos propres images
  const photos = {
    1: "/photos/1.jpg",
    4: "/photos/4.jpg",
    7: "/photos/7.jpg",
    10: "/photos/10.png",
    13: "/photos/13.jpg",
    16: "/photos/16.png",
    19: "/photos/19.png",
    22: "/photos/22.jpg?v=bali",
    24: "/photos/24_final.png"
  };

  // État pour l'effet tempête
  const [isBlizzard, setIsBlizzard] = useState(false);
  // Ref pour passer la valeur au canvas sans re-render la boucle
  const targetSpeedRef = useRef(1);

  const audioRef = useRef(null);

  // --- GESTION AUDIO ---
  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Lecture bloquée par le navigateur"));
      }
      setIsPlaying(!isPlaying);
      setShowMusicHint(false); // La bulle disparaît après le premier clic
    }
  };

  // --- COMPTE A REBOURS ---
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    // La cible est le début du 25 décembre 2025 (minuit du 24)
    const targetDate = new Date("2025-12-25T00:00:00").getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;
      if (distance < 0) {
        clearInterval(interval);
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // --- SCROLL ---
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setScrollProgress(Number(scroll));
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- CLICS SUR LES DATES ---
  const handleDateClick = (num) => {
    // EFFET BLIZZARD DU 24 (Toujours déclenché au clic, même si verrouillé)
    if (num === 24) {
      triggerBlizzard();
    }

    // Vérification de la date
    const now = new Date();
    const unlockDate = new Date(2025, 11, num); // 11 = Décembre

    // Si on est avant la date de déblocage
    if (now < unlockDate) {
      const messages = [
        "Patience, petit scarabée...",
        "Pas encore !",
        "On ne triche pas 😉",
        "Rendez-vous le jour J",
        "C'est pour bientôt...",
        "Chut ! C'est une surprise."
      ];
      const randomMsg = messages[Math.floor(Math.random() * messages.length)];
      setIsToastGold(false);
      setToastMessage(`Le ${num} décembre : ${randomMsg}`);
      setTimeout(() => setToastMessage(null), 4000);
      return;
    }

    if (num === 24) {
      setIsToastGold(true);
      setToastMessage("✨ Le Grand Final... Ouvre l'enveloppe et garde ce moment au chaud. ✨");
      setTimeout(() => setToastMessage(null), 6000);

      // Afficher la photo du 24
      if (photos[24]) {
        setTimeout(() => {
          setSelectedPhoto(photos[24]);
          setIsModalOpen(true);
        }, 1500); // Petit délai pour laisser l'effet blizzard commencer
      }
    } else {
      // Vérifier si c'est une date avec photo (1, 4, 7, etc.)
      if (photos[num]) {
        setSelectedPhoto(photos[num]);
        setIsModalOpen(true);
        setToastMessage(null); // Pas de message toast si on ouvre une photo
      } else {
        // Cas standard (jours sans enveloppe) - Message du destin
        const destinyMessages = [
          "Crois en la magie de l'instant.",
          "Une belle surprise t'attend bientôt.",
          "Ton sourire est ton plus bel atout.",
          "La montagne t'appelle.",
          "Respire l'air frais et profite.",
          "Chaque jour est un cadeau.",
          "Laisse-toi porter par le vent.",
          "La douceur est une force."
        ];
        const randomMsg = destinyMessages[Math.floor(Math.random() * destinyMessages.length)];
        setIsToastGold(false);
        setToastMessage(`Message du ${num} : ${randomMsg}`);
        setTimeout(() => setToastMessage(null), 5000);
      }
    }
  };

  const closePhotoModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedPhoto(null), 300);
  };

  const triggerBlizzard = () => {
    setIsBlizzard(true);
    targetSpeedRef.current = 15; // Vitesse cible pour la tempête (plus rapide)

    // Arrêt progressif de la tempête après 6 secondes
    setTimeout(() => {
      setIsBlizzard(false);
      targetSpeedRef.current = 1; // Retour à la vitesse normale
    }, 6000);
  };

  // --- EFFET DE NEIGE (CANVAS) ---
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    const particleCount = window.innerWidth < 768 ? 40 : 70;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 1,
        baseSpeed: Math.random() * 1 + 0.5, // Vitesse normale stockée
        opacity: Math.random() * 0.5 + 0.3
      });
    }

    // Refs pour l'animation fluide
    const speedMultiplierRef = { current: 1 }; // On utilise un objet simple pour simuler une ref locale à l'effet si besoin, ou on utilise les refs du composant

    function animate() {
      ctx.clearRect(0, 0, width, height);

      // Interpolation linéaire pour une transition fluide de la vitesse
      // On rapproche doucement la vitesse actuelle de la vitesse cible
      speedMultiplierRef.current += (targetSpeedRef.current - speedMultiplierRef.current) * 0.02;

      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        ctx.fill();

        // LOGIQUE DU MOUVEMENT AVEC VITESSE VARIABLE
        // Le vent souffle vers la droite (X) et la neige tombe (Y)
        // On utilise le multiplicateur pour accélérer/décélérer

        const currentSpeed = p.baseSpeed * speedMultiplierRef.current;

        // Mouvement horizontal (vent) : augmente beaucoup plus que la chute verticale
        p.x += currentSpeed * 0.8;
        p.y += currentSpeed * 0.5;

        // Reset position quand sort de l'écran
        if (p.y > height) {
          p.y = 0;
          p.x = Math.random() * width;
        }
        if (p.x > width) {
          p.x = 0;
          p.y = Math.random() * height;
        }
      });
      requestAnimationFrame(animate);
    }
    animate();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className={`min-h-screen font-sans selection:bg-rose-500 selection:text-white overflow-x-hidden transition-colors duration-[2000ms] ease-in-out ${isBlizzard ? 'bg-[#0B1026]' : 'bg-slate-950'} text-white`}>

      {/* AUDIO ELEMENT */}
      <audio ref={audioRef} loop>
        <source src="https://cdn.pixabay.com/download/audio/2022/11/22/audio_febc508520.mp3?filename=christmas-lofi-126686.mp3" type="audio/mpeg" />
      </audio>

      {/* FLOATING MUSIC BUTTON - Z-Index augmenté à 100 pour être sûr d'être au dessus */}
      <div className="fixed bottom-8 right-6 z-[100] flex flex-col items-center">
        {showMusicHint && !isPlaying && (
          <div className="mb-3 px-4 py-2 bg-white text-slate-900 text-xs font-bold rounded-full shadow-2xl animate-bounce whitespace-nowrap z-[100]">
            Activer l'ambiance ♫
          </div>
        )}
        <button
          onClick={toggleAudio}
          className={`p-4 rounded-full shadow-2xl backdrop-blur-md transition-all duration-500 border border-white/10 ${isPlaying ? 'bg-rose-500 text-white rotate-180' : 'bg-white/10 text-slate-400 hover:bg-white/20'}`}
        >
          {isPlaying ? <Volume2 className="w-6 h-6 animate-pulse" /> : <Music className="w-6 h-6" />}
        </button>
      </div>

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[60] animate-bounce-in w-11/12 max-w-md text-center">
          <div className={`backdrop-blur-xl px-6 py-4 rounded-2xl shadow-2xl border flex items-center justify-center space-x-3 transition-all duration-500 ${isToastGold
            ? 'bg-amber-900/80 border-amber-400/50 text-amber-100 shadow-amber-500/20' // Style spécial 24
            : 'bg-rose-900/90 border-rose-500/30 text-white shadow-rose-900/50'
            }`}>
            {isToastGold ? <Sparkles className="w-5 h-5 text-amber-300 animate-spin-slow" /> : <Info className="w-5 h-5" />}
            <span className="font-medium text-sm leading-snug">{toastMessage}</span>
          </div>
        </div>
      )}

      {/* PHOTO MODAL */}
      {isModalOpen && selectedPhoto && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in-up">
          <div className="relative max-w-4xl w-full bg-white/5 border border-white/20 rounded-2xl p-2 shadow-2xl">
            <button
              onClick={closePhotoModal}
              className="absolute -top-12 right-0 md:-right-12 p-2 text-white/70 hover:text-white transition-colors"
            >
              <X className="w-8 h-8" />
            </button>

            <div className="relative rounded-xl overflow-hidden">
              <img
                src={selectedPhoto}
                alt="Souvenir du jour"
                className="w-full h-auto max-h-[80vh] object-contain"
              />
            </div>

            <div className="flex justify-center mt-4 mb-2">
              <a
                href={selectedPhoto}
                download={`souvenir-calendrier.jpg`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-full font-medium transition-colors shadow-lg shadow-rose-900/40"
              >
                <Download className="w-4 h-4" />
                <span>Télécharger le souvenir</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Background Canvas for Snow */}
      <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-0" />

      {/* Background Gradient Orbs */}
      <div className={`fixed top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full blur-[120px] z-0 animate-pulse transition-colors duration-[2000ms] ${isBlizzard ? 'bg-cyan-900/40' : 'bg-rose-900/20'}`} />
      <div className={`fixed bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[120px] z-0 transition-colors duration-[2000ms] ${isBlizzard ? 'bg-blue-900/40' : 'bg-indigo-900/20'}`} />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 px-6 py-6 flex justify-between items-center mix-blend-difference">
        <div className="text-sm tracking-[0.3em] font-light uppercase opacity-80 hover:opacity-100 transition-opacity cursor-default">SKRZYNSKI</div>
        <Sparkles className="w-4 h-4 opacity-80" />
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 z-10 pt-20 pb-32">
        <div className="text-center space-y-6 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>

          {/* Badge */}
          <div className="inline-flex items-center justify-center space-x-2 border border-white/20 rounded-full px-4 py-1.5 backdrop-blur-md bg-white/5 mb-2 shadow-lg shadow-rose-500/10">
            <Snowflake className="w-3 h-3 text-rose-300" />
            <span className="text-[10px] md:text-xs tracking-widest uppercase text-rose-100">Le calendrier de Fanny 2025</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-thin tracking-tight bg-gradient-to-b from-white via-white to-white/50 bg-clip-text text-transparent">
            Le Calendrier <br /> Suspendu
          </h1>

          {/* Signature */}
          <div className="text-sm font-light tracking-[0.2em] text-rose-300 uppercase opacity-80 animate-pulse">
            By Benjamin
          </div>

          {/* COUNTDOWN TIMER */}
          <div className="py-6">
            <div className="inline-flex gap-4 md:gap-8 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-colors">
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-light text-white">{timeLeft.days}</div>
                <div className="text-[10px] uppercase tracking-widest text-slate-400">Jours</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-light text-white">{timeLeft.hours}</div>
                <div className="text-[10px] uppercase tracking-widest text-slate-400">Heures</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-light text-white">{timeLeft.minutes}</div>
                <div className="text-[10px] uppercase tracking-widest text-slate-400">Min</div>
              </div>
              <div className="text-center w-12">
                <div className="text-2xl md:text-3xl font-light text-rose-400">{timeLeft.seconds}</div>
                <div className="text-[10px] uppercase tracking-widest text-slate-400">Sec</div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3 uppercase tracking-widest">Avant la magie de Noël</p>
          </div>

          <p className="text-slate-400 max-w-md mx-auto text-lg font-light leading-relaxed px-4">
            Une expérience conçue pour t'accompagner jusqu'à Noël, entre ici et les sommets de Courchevel.
          </p>
        </div>

        <div className="absolute bottom-10 animate-bounce opacity-50">
          <ArrowDown className="w-6 h-6" />
        </div>
      </section>

      {/* The Concept Section */}
      <section className="relative py-20 px-6 z-10 max-w-4xl mx-auto">
        <FadeIn>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <h2 className="text-3xl font-light text-rose-100">Le Concept</h2>
              <div className="text-slate-300 leading-loose space-y-4 text-sm md:text-base">
                <p>
                  Avant ton départ, tu recevras une chaussette de Noël unique.
                </p>
                <p className="italic text-rose-200/80 border-l-2 border-rose-500/30 pl-4">
                  "Non pas que je te prenne pour Dobby (car tu es déjà libre !), mais parce que Noël ne serait pas Noël sans elle."
                </p>
                <p>
                  Ce n'est pas un simple tissu, c'est un lien. À l'intérieur, le temps et le hasard se mélangent pour rythmer tes journées jusqu'au 24 décembre.
                </p>
              </div>
            </div>

            <div className="relative h-64 md:h-96 w-full rounded-2xl overflow-hidden shadow-2xl shadow-rose-900/20 group order-1 md:order-2">
              <img
                src="https://images.unsplash.com/photo-1543589077-47d81606c1bf?q=80&w=800&auto=format&fit=crop"
                alt="Chaussette de Noël chaleureuse"
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <div className="absolute inset-0 border border-white/10 rounded-2xl pointer-events-none" />
            </div>
          </div>
        </FadeIn>
      </section>

      {/* The Rules Section */}
      <section className="relative py-20 px-6 z-10 bg-gradient-to-b from-transparent via-slate-900/50 to-transparent">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <h2 className="text-center text-3xl font-light mb-16">Les Règles du Jeu</h2>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Card 1: The Fixed Dates */}
            <FadeIn delay={0.2}>
              <div className="h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-colors duration-500 relative overflow-hidden group flex flex-col">
                <div className="absolute -bottom-12 -right-12 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                  <Calendar className="w-48 h-48 rotate-12" />
                </div>
                <div className="relative z-10 flex-grow">
                  <h3 className="text-xl font-medium text-rose-300 mb-4">Les 9 Piliers</h3>
                  <p className="text-slate-400 mb-8 text-sm">
                    Certains jours sont gravés dans le marbre. Tu trouveras 9 enveloppes numérotées à ouvrir uniquement à la date mentionnée dessus.
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                    {[1, 4, 7, 10, 13, 16, 19, 22].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleDateClick(num)}
                        className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-200 text-sm font-semibold shadow-lg hover:bg-rose-500/20 hover:scale-110 transition-all duration-300"
                      >
                        {num}
                      </button>
                    ))}
                    {/* Day 24 Special Button */}
                    <button
                      onClick={() => handleDateClick(24)}
                      className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full border border-amber-400/50 bg-amber-500/20 text-amber-200 text-sm font-bold shadow-lg shadow-amber-900/30 hover:scale-110 hover:bg-amber-500/30 transition-all duration-300 animate-pulse"
                    >
                      24
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-4 italic opacity-60 text-center md:text-left">Clique sur les dates...</p>
                </div>
              </div>
            </FadeIn>

            {/* Card 2: The Random Destiny */}
            <FadeIn delay={0.4}>
              <div className="h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-colors duration-500 relative overflow-hidden group flex flex-col">
                <div className="absolute -bottom-12 -right-12 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                  <Wind className="w-48 h-48 -rotate-12" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-xl font-medium text-indigo-300 mb-4">Le Destin (15 Mots)</h3>

                  <p className="text-slate-400 mb-8 text-sm leading-relaxed">
                    Pour les jours sans enveloppe, le destin prend le relais. Tu piocheras l'un des 15 mots restants pour qu'il accompagne chaque matin ta journée.
                  </p>

                  {/* DESIGN CLEAN ET EPURÉ POUR LA CITATION */}
                  <div className="mb-8 pl-4 border-l border-indigo-400/30">
                    <p className="text-indigo-100/90 text-sm leading-7 font-light">
                      Chaque matin, laisse ta main choisir le message dont tu as besoin. Garde ce mot avec toi toute la journée et relis-le à chaque fois que tu en sentiras le besoin.
                    </p>
                  </div>

                  {/* Note PS Humour */}
                  <div className="flex items-start space-x-3 text-xs text-slate-500 border-t border-white/10 pt-4 mt-auto">
                    <Feather className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                    <p className="italic leading-relaxed">
                      <span className="font-bold text-slate-400 not-italic">PS :</span> La calligraphie n’est pas mon fort. Je te promets que c’est bien avec mes mains que j’ai écrit et je peux même te dire que je me suis appliqué !
                    </p>
                  </div>

                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Destination Section */}
      <section className="relative py-32 px-6 z-10">
        <FadeIn>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center space-x-2 text-rose-400 mb-4">
              <MapPin className="w-5 h-5" />
              <span className="uppercase tracking-widest text-sm font-bold">Courchevel 1850</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-thin text-white">
              Laissons le destin <br />
              <span className="text-slate-500 italic">Nous surprendre</span>
            </h2>
            <p className="text-slate-400 leading-relaxed pt-4 px-4">
              Ce calendrier a été conçu pour t'apporter un peu de chaleur chaque matin de ta saison, <br className="hidden md:block" /> même au cœur de la montagne.
            </p>
          </div>
        </FadeIn>
      </section>

      {/* Footer */}
      <footer className="relative py-12 border-t border-white/5 text-center z-10">
        <div className="flex items-center justify-center space-x-2 text-slate-600 text-xs tracking-widest uppercase">
          <span>Concept by Saiko</span>
          <span>•</span>
          <span className="flex items-center">Made with <Heart className="w-3 h-3 mx-1 text-rose-800 fill-rose-900" /> for Her</span>
        </div>
      </footer>

      {/* Global Styles for Animation */}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 1s ease-out forwards;
        }
        @keyframes bounce-in {
            0% { transform: translate(-50%, -20px); opacity: 0; }
            60% { transform: translate(-50%, 10px); opacity: 1; }
            100% { transform: translate(-50%, 0); }
        }
        .animate-bounce-in {
            animation: bounce-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        .animate-spin-slow {
            animation: spin 3s linear infinite;
        }
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

// Helper component for scroll reveal animations
const FadeIn = ({ children, delay = 0 }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(ref.current);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
        transition: `opacity 1s ease-out ${delay}s, transform 1s ease-out ${delay}s`,
      }}
    >
      {children}
    </div>
  );
};

export default App;
