/* ========================================================================
   Casa da Bebida · Experience — APP
   Componentes React e lógica de fluxo
   ======================================================================== */

const { useState, useEffect, useMemo } = React;

// lucide-react UMD pode expor o global em diferentes nomes — probamos todos
const __lucide = window.lucideReact || window.LucideReact || window.lucide || {};
function __makeIconFallback(name) {
  return (props) => React.createElement("span", {
    "data-icon": name,
    "aria-hidden": "true",
    style: { display: "inline-block", width: (props && props.size) || 16, height: (props && props.size) || 16 }
  });
}
function __icon(name) { return __lucide[name] || __makeIconFallback(name); }

const Sparkles     = __icon("Sparkles");
const Wine         = __icon("Wine");
const Check        = __icon("Check");
const ChevronRight = __icon("ChevronRight");
const Star         = __icon("Star");
const Mail         = __icon("Mail");
const Phone        = __icon("Phone");
const User         = __icon("User");
const ArrowRight   = __icon("ArrowRight");
const ArrowLeft    = __icon("ArrowLeft");
const Crown        = __icon("Crown");
const Leaf         = __icon("Leaf");
const Palmtree     = __icon("Palmtree");
const MapPin       = __icon("MapPin");
const Landmark     = __icon("Landmark");
const Flame        = __icon("Flame");
const ShieldCheck  = __icon("ShieldCheck");
const Lock         = __icon("Lock");
const BookOpen     = __icon("BookOpen");
const XIcon        = __icon("X");

/* =========================================================================
   CASA DA BEBIDA — EXPERIENCE
   Identidade oficial: azul #003E9C · Poppins · logo oficial
   ========================================================================= */

/* =========================================================================
   APP
   ========================================================================= */
function CasaDaBebidaExperience() {
  const [step, setStep] = useState("landing");
  const [user, setUser] = useState({ nome: "", email: "", telefone: "", marketing: true });
  const [reguaId, setReguaId] = useState(null);
  const [destilado, setDestilado] = useState(null); // "whisky" | "rum" | "cachaca"
  const [tastings, setTastings] = useState({});
  const [whiskyIdx, setWhiskyIdx] = useState(0);
  const [finalQ, setFinalQ] = useState({ destiladoFav: null, preferencia: null, sabores: [], objetivo: null });
  const [badges, setBadges] = useState([]);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState(null);
  const [aromaGuideOpen, setAromaGuideOpen] = useState(false);

  // Volta o usuário para o ato anterior (sem apagar dados já preenchidos)
  function goBack() {
    if (step === "signup") setStep("landing");
    else if (step === "destilado") setStep("signup");
    else if (step === "regua") setStep("destilado");
    else if (step === "tasting") {
      if (whiskyIdx === 0) setStep("regua");
      else setWhiskyIdx((i) => i - 1);
    }
    else if (step === "questionnaire") {
      const whiskies = reguaId ? (REGUAS[reguaId]?.whiskies || []) : [];
      setWhiskyIdx(Math.max(0, whiskies.length - 1));
      setStep("tasting");
    }
    else if (step === "result") setStep("questionnaire");
  }

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    // Favicon oficial da Casa da Bebida
    let favicon = document.querySelector("link[rel='icon']");
    const createdFavicon = !favicon;
    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.appendChild(favicon);
    }
    const prevHref = favicon.href;
    favicon.href = FAVICON_URL;

    const prevTitle = document.title;
    document.title = "Casa da Bebida · Experience";

    return () => {
      document.head.removeChild(link);
      document.title = prevTitle;
      if (createdFavicon) document.head.removeChild(favicon);
      else favicon.href = prevHref;
    };
  }, []);

  // Auto-scroll elegante toda vez que muda de etapa ou de whisky
  useEffect(() => {
    const t = setTimeout(() => {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 80);
    return () => clearTimeout(t);
  }, [step, whiskyIdx]);

  const regua = reguaId ? REGUAS[reguaId] : null;
  const whiskies = regua?.whiskies || [];
  const whisky = whiskies[whiskyIdx];

  const progress = useMemo(() => {
    if (step === "landing") return 0;
    if (step === "signup") return 8;
    if (step === "destilado") return 16;
    if (step === "regua") return 24;
    if (step === "tasting" && whisky) {
      const base = 32;
      const per = 43 / (whiskies.length || 1);
      return base + whiskyIdx * per + per * 0.5;
    }
    if (step === "questionnaire") return 85;
    if (step === "result") return 100;
    return 0;
  }, [step, whiskyIdx, whiskies.length]);

  function addBadge(b) {
    setBadges((prev) => {
      if (prev.find((x) => x.id === b.id)) return prev;
      const stamp = Date.now();
      // nova conquista: dispara toast
      setToast({ ...b, t: stamp });
      setTimeout(() => setToast((cur) => (cur && cur.t === stamp ? null : cur)), 3200);
      return [...prev, b];
    });
  }

  const resultado = useMemo(() => {
    if (step !== "result") return null;
    const score = { light: 0, balanced: 0, intense: 0, smoke: 0, sweet: 0, fruit: 0, wood: 0, easy: 0, complex: 0, iconic: 0 };
    const addP = (obj, mult) => {
      Object.entries(obj || {}).forEach(([k, v]) => {
        score[k] = (score[k] || 0) + v * mult;
      });
    };
    const prefMap = { leve: { light: 5, easy: 3 }, equilibrado: { balanced: 5, complex: 2 }, intenso: { intense: 5, smoke: 3, complex: 2 } };
    const objMap = { facil: { easy: 5, light: 2 }, complexo: { complex: 5, balanced: 2 }, marcante: { iconic: 5, intense: 3 } };
    const savorMap = { doce: { sweet: 3 }, frutado: { fruit: 3 }, amadeirado: { wood: 3 }, defumado: { smoke: 3, intense: 2 } };

    // Pesos rebalanceados após remoção de harmonização: 45% perfil / 30% sensorial / 25% emocional
    const PW = 0.45;
    addP(prefMap[finalQ.preferencia], PW * 10);
    addP(objMap[finalQ.objetivo], PW * 10);
    finalQ.sabores.forEach((s) => addP(savorMap[s], PW * 10));

    const SW = 0.30;
    Object.values(tastings).forEach((t) => {
      (t.aroma || []).forEach((aId) => { const a = AROMAS.find((x) => x.id === aId); if (a) addP(a.v, SW * 10); });
      (t.sabor || []).forEach((aId) => { const a = AROMAS.find((x) => x.id === aId); if (a) addP(a.v, SW * 10); });
    });

    const EW = 0.25;
    Object.entries(tastings).forEach(([wid, t]) => {
      const rating = t.avaliacao || 0;
      const w = Object.values(REGUAS).flatMap((r) => r.whiskies).find((x) => x.id === wid);
      if (w && rating > 0) {
        Object.entries(w.vector).forEach(([k, v]) => {
          score[k] = (score[k] || 0) + (v * (rating / 5)) * EW * 10;
        });
      }
    });

    const perfilScore = {
      iniciante: score.light + score.easy + score.sweet * 0.5,
      classico: score.balanced * 1.5 + score.fruit + score.wood,
      aventureiro: score.intense + score.smoke * 1.5 + score.complex * 0.5,
      colecionador: score.iconic * 1.5 + score.complex + score.wood * 0.5,
    };
    const perfilKey = Object.entries(perfilScore).sort((a, b) => b[1] - a[1])[0][0];
    const perfil = PERFIS[perfilKey];

    const allWhiskies = Object.values(REGUAS).flatMap((r) =>
      r.whiskies.map((w) => ({ ...w, reguaName: r.name, reguaId: r.id }))
    );

    // Filtra pelo destilado favorito (se escolhido) — garante a regra pedida
    const allowedReguas = finalQ.destiladoFav
      ? (REGUAS_POR_DESTILADO[finalQ.destiladoFav] || [])
      : null;
    const filteredWhiskies = allowedReguas
      ? allWhiskies.filter((w) => allowedReguas.includes(w.reguaId))
      : allWhiskies;
    const searchPool = filteredWhiskies.length > 0 ? filteredWhiskies : allWhiskies;

    const maxU = Math.max(...Object.values(score), 1);
    const userNorm = Object.fromEntries(Object.entries(score).map(([k, v]) => [k, v / maxU]));
    let best = null;
    let bestScore = -Infinity;
    for (const w of searchPool) {
      const maxW = Math.max(...Object.values(w.vector), 1);
      const wNorm = Object.fromEntries(Object.entries(w.vector).map(([k, v]) => [k, v / maxW]));
      let dot = 0;
      Object.keys(userNorm).forEach((k) => { dot += userNorm[k] * (wNorm[k] || 0); });
      if (dot > bestScore) { bestScore = dot; best = w; }
    }

    return { perfil, recomendacao: best, destiladoFav: finalQ.destiladoFav };
  }, [step, finalQ, tastings]);

  useEffect(() => {
    async function save() {
      if (step === "result" && resultado && !saved) {
        try {
          const key = `casa:profile:${Date.now()}`;
          const payload = {
            criadoEm: new Date().toISOString(),
            user, reguaId, tastings, finalQ,
            perfil: resultado.perfil.id,
            recomendacao: resultado.recomendacao?.id,
            badges: badges.map((b) => b.id),
          };
          if (typeof window !== "undefined" && window.storage) {
            await window.storage.set(key, JSON.stringify(payload));
          }
          setSaved(true);
        } catch (e) { setSaved(true); }
      }
    }
    save();
  }, [step, resultado, saved, user, reguaId, tastings, finalQ, badges]);

  return (
    <div
      style={{
        fontFamily: "'Poppins', system-ui, sans-serif",
        background: BRAND.bg,
        color: BRAND.text,
        minHeight: "100vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={atmosphereStyle} aria-hidden />
      <div style={dotPatternStyle} aria-hidden />

      {step !== "landing" && (<TopBar progress={progress} badges={badges} step={step} />)}

      <main style={{ position: "relative", zIndex: 2, padding: "2rem 1.25rem 4rem" }}>
        <div style={{ maxWidth: 980, margin: "0 auto" }}>
          {step === "landing" && <Landing onStart={() => setStep("signup")} />}
          {step === "signup" && (
            <Signup
              user={user}
              setUser={setUser}
              onBack={() => setStep("landing")}
              onNext={() => { addBadge({ id: "mergulho", label: "Mergulho Inicial", icon: "🎯" }); setStep("destilado"); }}
            />
          )}
          {step === "destilado" && (
            <DestiladoQuiz
              value={destilado}
              onBack={() => setStep("signup")}
              onPick={(id) => {
                setDestilado(id);
                setStep("regua");
              }}
            />
          )}
          {step === "regua" && (
            <ReguaSelect
              destilado={destilado}
              onBack={() => setStep("destilado")}
              onPick={(id) => { setReguaId(id); setWhiskyIdx(0); setTastings({}); setStep("tasting"); }}
            />
          )}
          {step === "tasting" && regua && whisky && (
            <TastingStep
              regua={regua} whisky={whisky} index={whiskyIdx} total={whiskies.length}
              value={tastings[whisky.id] || {}}
              onChange={(patch) => setTastings((prev) => ({ ...prev, [whisky.id]: { ...(prev[whisky.id] || {}), ...patch } }))}
              onBack={() => { if (whiskyIdx === 0) setStep("regua"); else setWhiskyIdx((i) => i - 1); }}
              onNext={() => {
                const t = tastings[whisky.id] || {};
                if ((t.aroma?.length || 0) >= 3) addBadge({ id: "nariz", label: "Nariz Curioso", icon: "👃" });
                if (t.avaliacao) addBadge({ id: "degustador", label: "Degustador", icon: "🥃" });
                if (whiskyIdx + 1 < whiskies.length) setWhiskyIdx((i) => i + 1);
                else { addBadge({ id: "mestre", label: "Mestre Degustador", icon: "🏆" }); setStep("questionnaire"); }
              }}
            />
          )}
          {step === "questionnaire" && (
            <Questionnaire
              value={finalQ} setValue={setFinalQ}
              onBack={() => { setWhiskyIdx(whiskies.length - 1); setStep("tasting"); }}
              onNext={() => { addBadge({ id: "perfil", label: "Perfil Desvendado", icon: "⭐" }); setStep("result"); }}
            />
          )}
          {step === "result" && resultado && (
            <Result
              user={user} regua={regua} resultado={resultado} badges={badges} saved={saved} tastings={tastings}
              onRestart={() => {
                setStep("landing"); setReguaId(null); setDestilado(null); setTastings({}); setWhiskyIdx(0);
                setFinalQ({ destiladoFav: null, preferencia: null, sabores: [], objetivo: null });
                setBadges([]); setSaved(false);
              }}
            />
          )}
        </div>
      </main>

      <BadgeToast toast={toast} />

      {/* Barra flutuante — volta + guia de aromas */}
      {step !== "landing" && (
        <FloatingActions
          canGoBack={step !== "landing"}
          onBack={goBack}
          onOpenAromaGuide={() => setAromaGuideOpen(true)}
        />
      )}

      <AromaGuideModal
        open={aromaGuideOpen}
        onClose={() => setAromaGuideOpen(false)}
      />

      <style>{css}</style>
    </div>
  );
}

/* =========================================================================
   COMPONENTES
   ========================================================================= */

function CasaLogo({ height = 32, white = false }) {
  // Aspect ratio do SVG oficial (viewBox 273.3 x 127)
  const width = height * (273.3 / 127);
  return (
    <div
      aria-label="Casa da Bebida"
      style={{
        height,
        width,
        display: "block",
        color: white ? "#FFFFFF" : BRAND.primary,
      }}
      className="casa-logo-inline"
      dangerouslySetInnerHTML={{ __html: LOGO_SVG_MARKUP }}
    />
  );
}

function TopBar({ progress, badges, step }) {
  const labels = {
    signup: "01 · Cadastro",
    destilado: "02 · Destilado",
    regua: "03 · Régua",
    tasting: "04 · Degustação",
    questionnaire: "05 · Perfil",
    result: "06 · Resultado",
  };
  return (
    <header
      style={{
        position: "sticky", top: 0, zIndex: 10,
        backdropFilter: "blur(16px)",
        background: "rgba(255,255,255,0.85)",
        borderBottom: `1px solid ${BRAND.border}`,
        padding: "0.9rem 1.25rem",
      }}
    >
      <div style={{ maxWidth: 980, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
          <CasaLogo height={28} />
          <div style={{ height: 20, width: 1, background: BRAND.borderStrong }} />
          <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: BRAND.primary, fontWeight: 600 }}>
            Experience
          </div>
        </div>

        <div style={{ flex: 1, maxWidth: 420, display: "flex", alignItems: "center", gap: ".75rem" }}>
          <div style={{ fontSize: 10, letterSpacing: 2, color: BRAND.primary, fontWeight: 600, whiteSpace: "nowrap" }}>
            {labels[step] || ""}
          </div>
          <div style={{ flex: 1, height: 3, background: BRAND.soft, borderRadius: 99, position: "relative", overflow: "hidden" }}>
            <div
              style={{
                height: "100%", width: `${progress}%`,
                background: `linear-gradient(90deg, ${BRAND.primary}, ${BRAND.secondary})`,
                transition: "width .7s cubic-bezier(.2,.8,.2,1)", borderRadius: 99,
                position: "relative", overflow: "hidden",
              }}
            >
              <div className="progress-shimmer" aria-hidden />
            </div>
          </div>
          <div style={{ fontSize: 10, color: BRAND.primary, fontWeight: 600, width: 30, textAlign: "right" }}>
            {Math.round(progress)}%
          </div>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          {badges.slice(-4).map((b) => (
            <div
              key={b.id} title={b.label} className="badge-pulse"
              style={{
                width: 28, height: 28, borderRadius: "50%",
                background: BRAND.soft, border: `1.5px solid ${BRAND.primary}`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
              }}
            >
              {b.icon}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}

function BadgeToast({ toast }) {
  if (!toast) return null;
  return (
    <div
      key={toast.t}
      className="badge-toast"
      style={{
        position: "fixed",
        top: 80,
        right: 20,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        gap: ".8rem",
        padding: ".85rem 1.15rem",
        background: "#fff",
        border: `1.5px solid ${BRAND.primary}`,
        borderRadius: 999,
        boxShadow: "0 12px 32px rgba(0,62,156,0.18)",
        minWidth: 240,
        pointerEvents: "none",
      }}
      role="status"
      aria-live="polite"
    >
      <div
        style={{
          width: 40, height: 40, borderRadius: "50%",
          background: BRAND.soft,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20,
          flexShrink: 0,
          position: "relative",
        }}
      >
        <span className="toast-ring" />
        <span style={{ position: "relative", zIndex: 1 }}>{toast.icon}</span>
      </div>
      <div style={{ lineHeight: 1.2 }}>
        <div
          style={{
            fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase",
            color: BRAND.primary, fontWeight: 700,
          }}
        >
          Nova conquista
        </div>
        <div style={{ fontSize: 14, color: BRAND.text, fontWeight: 600, marginTop: 2 }}>
          {toast.label}
        </div>
      </div>
    </div>
  );
}

function FloatingActions({ canGoBack, onBack, onOpenAromaGuide }) {
  return (
    <>
      {canGoBack && (
        <button
          onClick={onBack}
          className="floating-back"
          aria-label="Voltar ao ato anterior"
          style={{
            position: "fixed",
            top: 80,
            left: 20,
            zIndex: 20,
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "#fff",
            border: `1.5px solid ${BRAND.border}`,
            color: BRAND.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontFamily: "'Poppins', sans-serif",
            boxShadow: "0 6px 18px rgba(0,62,156,0.12)",
            transition: "all .2s",
          }}
        >
          <ArrowLeft size={18} strokeWidth={2.2} />
        </button>
      )}

      <button
        onClick={onOpenAromaGuide}
        className="floating-guide"
        aria-label="Abrir guia de aromas"
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          zIndex: 20,
          display: "inline-flex",
          alignItems: "center",
          gap: ".55rem",
          padding: ".85rem 1.15rem",
          borderRadius: 999,
          background: BRAND.primary,
          border: "none",
          color: "#fff",
          fontSize: 12.5,
          letterSpacing: ".3px",
          fontWeight: 600,
          fontFamily: "'Poppins', sans-serif",
          cursor: "pointer",
          boxShadow: "0 10px 28px rgba(0,62,156,0.35)",
          transition: "all .2s",
        }}
      >
        <BookOpen size={16} strokeWidth={2.2} />
        Guia de Aromas
      </button>
    </>
  );
}

function AromaGuideModal({ open, onClose }) {
  // Fecha com ESC
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Guia de Aromas"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(11, 25, 51, 0.7)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 14,
          maxWidth: 780,
          width: "100%",
          maxHeight: "92vh",
          overflow: "auto",
          position: "relative",
          boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        <div
          style={{
            position: "sticky",
            top: 0,
            background: "#fff",
            padding: "1.25rem 1.5rem",
            borderBottom: `1px solid ${BRAND.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            zIndex: 2,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 10, letterSpacing: 3, textTransform: "uppercase",
                color: BRAND.primary, fontWeight: 700, marginBottom: 2,
              }}
            >
              Guia de Aromas
            </div>
            <h3
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontSize: 20, fontWeight: 700, margin: 0,
                letterSpacing: "-0.02em", color: BRAND.text,
              }}
            >
              Roda de aromas e sabores
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar guia"
            style={{
              width: 36, height: 36, borderRadius: "50%",
              background: BRAND.soft, border: "none",
              color: BRAND.primary, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
              transition: "all .2s",
            }}
          >
            <XIcon size={18} strokeWidth={2.2} />
          </button>
        </div>

        <div style={{ padding: "1.25rem 1.5rem 1.75rem" }}>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: BRAND.textMuted, margin: 0, marginBottom: "1rem" }}>
            Use a roda como referência para identificar aromas e sabores durante a degustação.
            Leia de dentro para fora: <strong style={{ color: BRAND.text }}>categoria</strong> no centro,
            <strong style={{ color: BRAND.text }}> subcategoria</strong> no meio e <strong style={{ color: BRAND.text }}>descritor</strong> na borda.
          </p>

          <div
            style={{
              background: "#0B0B0B",
              borderRadius: 10,
              padding: "1rem",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <img
              src={AROMA_WHEEL_URL}
              alt="Roda de aromas e sabores da Casa da Bebida"
              style={{
                maxWidth: "100%",
                height: "auto",
                display: "block",
                borderRadius: 6,
              }}
            />
          </div>

          <div
            style={{
              marginTop: "1.25rem",
              padding: "1rem 1.2rem",
              background: BRAND.soft,
              borderLeft: `3px solid ${BRAND.primary}`,
              borderRadius: 6,
              fontSize: 13.5,
              lineHeight: 1.55,
              color: BRAND.text,
            }}
          >
            <strong style={{ color: BRAND.primary, fontWeight: 600 }}>Dica do sommelier:</strong> comece pela categoria mais evidente (frutal, floral, amadeirado…)
            e vá refinando para a subcategoria que mais se aproxima do que você percebeu. Não há resposta certa —
            seu paladar é único.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- LANDING ---------- */
function Landing({ onStart }) {
  return (
    <section className="fade-in" style={{ textAlign: "center", padding: "3rem 0 2rem" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "2.5rem" }}>
        <CasaLogo height={48} />
      </div>

      <div
        style={{
          display: "inline-block", fontSize: 11, letterSpacing: 4,
          textTransform: "uppercase", color: BRAND.primary,
          marginBottom: "2rem", padding: ".5rem 1.2rem",
          background: BRAND.soft, borderRadius: 99, fontWeight: 600,
          opacity: 0, animation: "fadeUp .8s .1s forwards",
        }}
      >
        Uma jornada em cinco atos
      </div>

      <h1
        style={{
          fontFamily: "'Poppins', sans-serif", fontWeight: 700,
          fontSize: "clamp(2.6rem, 6.5vw, 4.8rem)", lineHeight: 1.05,
          margin: 0, letterSpacing: "-0.035em",
          opacity: 0, animation: "fadeUp .9s .3s forwards", color: BRAND.text,
        }}
      >
        Descubra seu<br />
        <span style={{ color: BRAND.primary, position: "relative", display: "inline-block" }}>
          perfil de destilado
          <svg
            width="100%" height="12" viewBox="0 0 300 12" preserveAspectRatio="none"
            style={{ position: "absolute", left: 0, bottom: -4, width: "100%", height: 10 }}
          >
            <path
              d="M 2 8 Q 75 2, 150 6 T 298 7"
              stroke={BRAND.secondary} strokeWidth="3" fill="none" strokeLinecap="round"
              className="underline-draw"
            />
          </svg>
        </span>
        .
      </h1>

      <p
        style={{
          marginTop: "2rem", fontSize: 17, lineHeight: 1.6, maxWidth: 560,
          margin: "2rem auto 0", color: BRAND.textMuted, fontWeight: 400,
          opacity: 0, animation: "fadeUp 1s .5s forwards",
        }}
      >
        Quinze minutos. Três destilados. Uma recomendação feita à mão pelo nosso algoritmo
        sensorial — e guardada no seu nome na Casa da Bebida.
      </p>

      <div style={{ marginTop: "2.5rem", opacity: 0, animation: "fadeUp 1s .7s forwards" }}>
        <PrimaryButton onClick={onStart} size="lg">
          Começar a jornada <ArrowRight size={18} />
        </PrimaryButton>
      </div>

      <div
        style={{
          marginTop: "4.5rem",
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem", maxWidth: 820, margin: "4.5rem auto 0",
          opacity: 0, animation: "fadeUp 1.1s .9s forwards",
        }}
      >
        <Pillar icon={<Sparkles size={20} />} title="Guiado" text="Cada etapa conduz você pelos sentidos — aroma, sabor, sensação." />
        <Pillar icon={<Wine size={20} />} title="Personalizado" text="Algoritmo próprio com quatro camadas de análise sensorial." />
        <Pillar icon={<Crown size={20} />} title="Memorável" text="Recomendação exclusiva + próxima experiência feita para você." />
      </div>

      <div
        style={{
          marginTop: "3rem", fontSize: 11, letterSpacing: 2,
          textTransform: "uppercase", color: BRAND.textFaint, fontWeight: 500,
        }}
      >
        Consuma com moderação · 18+
      </div>
    </section>
  );
}

function Pillar({ icon, title, text }) {
  return (
    <div
      className="pillar-card"
      style={{
        textAlign: "left", padding: "1.5rem 1.25rem",
        background: BRAND.bg, border: `1px solid ${BRAND.border}`,
        borderRadius: 8, transition: "all .3s",
      }}
    >
      <div
        style={{
          width: 44, height: 44, background: BRAND.soft, color: BRAND.primary,
          borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: "1rem",
        }}
      >
        {icon}
      </div>
      <div style={{ fontSize: 17, fontWeight: 600, marginBottom: ".35rem", color: BRAND.text }}>
        {title}
      </div>
      <div style={{ fontSize: 13.5, lineHeight: 1.55, color: BRAND.textMuted }}>{text}</div>
    </div>
  );
}

/* ---------- SIGNUP ---------- */
function Signup({ user, setUser, onBack, onNext }) {
  const valid = user.nome.trim().length > 1 && /@/.test(user.email) && user.telefone.length >= 8;
  return (
    <section className="fade-in" style={{ maxWidth: 540, margin: "0 auto", padding: "2rem 0" }}>
      <SectionHeader
        kicker="Ato 01"
        title={<>Seu nome na <span style={{ color: BRAND.primary }}>adega</span>.</>}
        subtitle="Guardamos sua jornada para que você possa voltar — e para que o sommelier saiba quem você é na próxima visita."
      />

      <div style={{ marginTop: "2.5rem", display: "flex", flexDirection: "column", gap: "1.2rem" }}>
        <Field label="Nome" icon={<User size={14} />}>
          <input value={user.nome} onChange={(e) => setUser({ ...user, nome: e.target.value })} placeholder="Como gostaria de ser chamado" style={inputStyle} />
        </Field>
        <Field label="Email" icon={<Mail size={14} />}>
          <input type="email" value={user.email} onChange={(e) => setUser({ ...user, email: e.target.value })} placeholder="voce@exemplo.com" style={inputStyle} />
        </Field>
        <Field label="Telefone" icon={<Phone size={14} />}>
          <input value={user.telefone} onChange={(e) => setUser({ ...user, telefone: e.target.value })} placeholder="(11) 9 0000-0000" style={inputStyle} />
        </Field>

        <label
          style={{
            display: "flex", alignItems: "flex-start", gap: ".8rem", cursor: "pointer",
            marginTop: ".75rem", padding: "1.1rem 1.2rem",
            border: `1.5px solid ${user.marketing ? BRAND.primary : BRAND.border}`,
            background: user.marketing ? BRAND.soft : BRAND.bg,
            borderRadius: 8, transition: "all .2s",
          }}
        >
          <div
            onClick={(e) => { e.preventDefault(); setUser({ ...user, marketing: !user.marketing }); }}
            style={{
              width: 20, height: 20,
              border: `2px solid ${user.marketing ? BRAND.primary : BRAND.borderStrong}`,
              borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center",
              marginTop: 1, flexShrink: 0,
              background: user.marketing ? BRAND.primary : BRAND.bg,
              transition: "all .2s",
            }}
          >
            {user.marketing && <Check size={13} color="#fff" strokeWidth={3.5} />}
          </div>
          <div style={{ fontSize: 13.5, lineHeight: 1.55, color: BRAND.text }}>
            <strong style={{ fontWeight: 600 }}>Quero receber experiências e ofertas exclusivas</strong> da Casa da Bebida —
            lançamentos, curadorias e convites para eventos privados.
          </div>
        </label>

        <div style={{ display: "flex", alignItems: "center", gap: ".5rem", fontSize: 12, color: BRAND.textFaint, marginTop: ".2rem" }}>
          <Lock size={13} /> Seus dados são tratados conforme a LGPD.
        </div>
      </div>

      <NavRow onBack={onBack} onNext={onNext} nextDisabled={!valid} nextLabel="Escolher régua" />
    </section>
  );
}

function Field({ label, icon, children }) {
  return (
    <label style={{ display: "block" }}>
      <div
        style={{
          fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase",
          color: BRAND.primary, fontWeight: 600, marginBottom: ".5rem",
          display: "flex", alignItems: "center", gap: ".4rem",
        }}
      >
        {icon} {label}
      </div>
      {children}
    </label>
  );
}

/* ---------- RÉGUA ---------- */

/* ---------- QUIZ DO DESTILADO ---------- */
function DestiladoQuiz({ value, onBack, onPick }) {
  const opcoes = [
    {
      id: "whisky",
      label: "Whisky",
      sub: "Escocês, japonês, americano",
      description: "Do sherry cask ao bourbon tostado — uma jornada em quatro réguas.",
      icon: <Crown size={24} />,
    },
    {
      id: "rum",
      label: "Rum",
      sub: "Caribenho e latino",
      description: "A alma tropical em três expressões — cana, madeira e tempo.",
      icon: <Palmtree size={24} />,
    },
    {
      id: "cachaca",
      label: "Cachaça",
      sub: "Brasilidade autêntica",
      description: "Do branco cristalino ao envelhecido em carvalho nacional.",
      icon: <MapPin size={24} />,
    },
  ];

  return (
    <section className="fade-in" style={{ padding: "1rem 0" }}>
      <SectionHeader
        kicker="Ato 02"
        title={<>Descubra seu <span style={{ color: BRAND.primary }}>destilado</span>.</>}
        subtitle="O que você costuma beber? Vamos preparar a experiência certa para o seu paladar."
      />

      <div
        style={{
          marginTop: "2.5rem",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1rem",
        }}
      >
        {opcoes.map((o, i) => {
          const selected = value === o.id;
          return (
            <button
              key={o.id}
              onClick={() => onPick(o.id)}
              className={`destilado-card ${selected ? "destilado-on" : ""}`}
              style={{
                textAlign: "left",
                background: selected ? BRAND.soft : BRAND.bg,
                border: `1.5px solid ${selected ? BRAND.primary : BRAND.border}`,
                borderRadius: 12,
                color: BRAND.text,
                padding: "1.75rem 1.5rem",
                cursor: "pointer",
                fontFamily: "'Poppins', sans-serif",
                transition: "all .3s cubic-bezier(.2,.8,.2,1)",
                animation: `fadeUp .55s ${0.1 + i * 0.08}s backwards`,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: 56, height: 56,
                  background: BRAND.primary,
                  color: "#fff",
                  borderRadius: 10,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: "1.25rem",
                }}
              >
                {o.icon}
              </div>
              <div
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: 24, fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: BRAND.text,
                  lineHeight: 1.1,
                }}
              >
                {o.label}
              </div>
              <div
                style={{
                  fontSize: 12.5, color: BRAND.primary,
                  fontWeight: 500, marginTop: ".3rem",
                  letterSpacing: ".2px",
                }}
              >
                {o.sub}
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.55, color: BRAND.textMuted, marginTop: ".9rem", marginBottom: 0 }}>
                {o.description}
              </p>
              <div
                style={{
                  marginTop: "1.5rem",
                  paddingTop: "1rem",
                  borderTop: `1px dashed ${BRAND.borderStrong}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 11,
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  color: BRAND.primary,
                  fontWeight: 700,
                }}
              >
                <span>Começar jornada</span>
                <ChevronRight size={16} />
              </div>
            </button>
          );
        })}
      </div>

      <NavRow onBack={onBack} hideNext />
    </section>
  );
}

function ReguaSelect({ destilado, onBack, onPick }) {
  const reguaIcons = {
    macallan: <Crown size={22} />,
    suntory: <Leaf size={22} />,
    rum: <Palmtree size={22} />,
    cachaca: <MapPin size={22} />,
    blended: <Landmark size={22} />,
    american: <Flame size={22} />,
  };

  const allowedIds = destilado ? REGUAS_POR_DESTILADO[destilado] : Object.keys(REGUAS);
  const reguasFiltradas = allowedIds
    .map((id) => REGUAS[id])
    .filter(Boolean);
  const info = destilado ? DESTILADO_INFO[destilado] : null;

  return (
    <section className="fade-in" style={{ padding: "1rem 0" }}>
      <SectionHeader
        kicker="Ato 03"
        title={
          info ? (
            <>Suas réguas de <span style={{ color: BRAND.primary }}>{info.label.toLowerCase()}</span>.</>
          ) : (
            <>Escolha a <span style={{ color: BRAND.primary }}>régua</span>.</>
          )
        }
        subtitle={info ? info.description : "Cada régua é uma trilha sensorial desenhada para revelar uma dimensão diferente do seu paladar."}
      />

      <div style={{ marginTop: "2.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
        {reguasFiltradas.map((r, i) => (
          <button
            key={r.id} onClick={() => onPick(r.id)} className="regua-card"
            style={{
              textAlign: "left", background: BRAND.bg,
              border: `1.5px solid ${BRAND.border}`, borderRadius: 10,
              color: BRAND.text, padding: "1.75rem 1.5rem", cursor: "pointer",
              position: "relative", transition: "all .35s cubic-bezier(.2,.8,.2,1)",
              animation: `fadeUp .6s ${0.1 + i * 0.08}s backwards`,
              overflow: "hidden", fontFamily: "'Poppins', sans-serif",
            }}
          >
            <div
              className="regua-glow"
              style={{
                position: "absolute", inset: 0,
                background: `radial-gradient(600px circle at 20% 0%, ${BRAND.soft}, transparent 50%)`,
                opacity: 0, transition: "opacity .5s", pointerEvents: "none",
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", position: "relative" }}>
              <div
                style={{
                  width: 48, height: 48, background: BRAND.primary, color: "#fff",
                  borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                {reguaIcons[r.id]}
              </div>
              <div
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: 42,
                  color: BRAND.soft,
                  lineHeight: 1,
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                }}
              >
                {r.number}
              </div>
            </div>
            <h3
              style={{
                fontFamily: "'Poppins', sans-serif", fontSize: 22, fontWeight: 700,
                margin: 0, lineHeight: 1.15, letterSpacing: "-0.02em", color: BRAND.text,
              }}
            >
              {r.name}
            </h3>
            <div style={{ color: BRAND.primary, fontSize: 14, fontWeight: 500, marginTop: ".25rem" }}>
              {r.tagline}
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, color: BRAND.textMuted, marginTop: "1rem", marginBottom: 0 }}>
              {r.description}
            </p>
            <div
              style={{
                marginTop: "1.5rem", paddingTop: "1.2rem",
                borderTop: `1px dashed ${BRAND.borderStrong}`,
                fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase",
                color: BRAND.textMuted, fontWeight: 600,
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}
            >
              <span>{r.whiskies.length} destilados · ~12 min</span>
              <ChevronRight size={16} color={BRAND.primary} />
            </div>
          </button>
        ))}
      </div>

      <NavRow onBack={onBack} hideNext />
    </section>
  );
}

/* ---------- TASTING ---------- */
function TastingStep({ regua, whisky, index, total, value, onChange, onBack, onNext }) {
  const valid =
    (value.aroma?.length || 0) >= 1 &&
    (value.sabor?.length || 0) >= 1 &&
    value.sensacao && value.avaliacao;

  const toggle = (key, id) => {
    const cur = value[key] || [];
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    onChange({ [key]: next });
  };

  return (
    <section className="fade-in" style={{ padding: "1rem 0 0" }}>
      <div
        style={{
          display: "flex", alignItems: "baseline", gap: ".6rem", marginBottom: ".5rem",
          fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
          color: BRAND.primary, fontWeight: 600,
        }}
      >
        <span>{regua.name}</span>
        <span style={{ color: BRAND.textFaint }}>•</span>
        <span style={{ color: BRAND.textMuted }}>
          Destilado {String(index + 1).padStart(2, "0")} de {String(total).padStart(2, "0")}
        </span>
      </div>

      <div
        key={whisky.id}
        className="whisky-card fade-in"
        style={{
          marginBottom: "2.5rem",
          display: "grid",
          gridTemplateColumns: "minmax(180px, 260px) 1fr",
          gap: "2rem",
          alignItems: "start",
          padding: "2rem",
          background: `linear-gradient(135deg, ${BRAND.bg} 0%, ${BRAND.bgTint} 100%)`,
          border: `1px solid ${BRAND.border}`,
          borderRadius: 14,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: -80, right: -80, width: 260, height: 260,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${BRAND.soft} 0%, transparent 70%)`,
            pointerEvents: "none",
          }}
        />

        <WhiskyPhoto whisky={whisky} />

        <div style={{ position: "relative", minWidth: 0 }}>
          <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: BRAND.primary, fontWeight: 700, marginBottom: ".5rem" }}>
            {whisky.origin}
          </div>
          <h2
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontSize: "clamp(1.6rem, 3.5vw, 2.3rem)",
              fontWeight: 700, lineHeight: 1.05, margin: 0,
              letterSpacing: "-0.03em", color: BRAND.text,
            }}
          >
            {whisky.name}
          </h2>
          <div style={{ fontSize: 15, color: BRAND.textMuted, fontWeight: 500, marginTop: ".3rem" }}>
            {whisky.subtitle}
          </div>

          <div
            style={{
              marginTop: "1.25rem",
              padding: "1rem 1.2rem",
              background: BRAND.soft,
              borderLeft: `3px solid ${BRAND.primary}`,
              borderRadius: 6,
              fontSize: 13,
              lineHeight: 1.55,
              color: BRAND.textMuted,
              fontStyle: "italic",
            }}
          >
            Agora é com você. Descreva com seus próprios sentidos — sem referências.
            No final da régua, a gente compara com a ficha oficial.
          </div>
        </div>
      </div>

      <TastingBlock number="01" title="Aroma" instruction="Cheire sem girar. Quais aromas você consegue identificar?">
        <ChipGrid items={AROMAS} selected={value.aroma || []} onToggle={(id) => toggle("aroma", id)} showHint />
      </TastingBlock>

      <TastingBlock number="02" title="Sabor" instruction="Um pequeno gole. Deixe o destilado passear pela língua.">
        <ChipGrid items={AROMAS} selected={value.sabor || []} onToggle={(id) => toggle("sabor", id)} />
      </TastingBlock>

      <TastingBlock number="03" title="Sensação" instruction="Como o destilado ocupa a boca?">
        <ChipGrid items={SENSACOES} selected={value.sensacao ? [value.sensacao] : []} onToggle={(id) => onChange({ sensacao: id })} />
      </TastingBlock>

      <TastingBlock number="04" title="Avaliação" instruction="De 1 a 5, o quanto este destilado te tocou?">
        <StarPicker value={value.avaliacao || 0} onChange={(n) => onChange({ avaliacao: n })} />
      </TastingBlock>

      <NavRow
        onBack={onBack} onNext={onNext} nextDisabled={!valid}
        nextLabel={index + 1 < total ? "Próximo destilado" : "Finalizar degustação"}
      />
    </section>
  );
}

// Proxy público que contorna CORS/hotlink e converte webp→jpg automaticamente
function proxyImg(url) {
  if (!url) return null;
  // Remove o prefixo http(s):// para o formato aceito pelo weserv
  const clean = url.replace(/^https?:\/\//, "");
  return `https://images.weserv.nl/?url=${encodeURIComponent(clean)}&w=600&output=png`;
}

function WhiskyPhoto({ whisky }) {
  // 3 tentativas: 1) URL direta  2) via proxy  3) fallback SVG
  const [stage, setStage] = useState(0);
  useEffect(() => { setStage(0); }, [whisky.id]);

  const src = stage === 0
    ? whisky.image
    : stage === 1
      ? proxyImg(whisky.image)
      : null;

  return (
    <div
      className="whisky-photo-wrap"
      style={{
        position: "relative",
        aspectRatio: "3 / 4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(180deg, ${BRAND.soft} 0%, ${BRAND.bg} 100%)`,
        borderRadius: 12,
        padding: "1.25rem",
        overflow: "hidden",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          bottom: "12%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "65%",
          height: 14,
          background: `radial-gradient(ellipse, rgba(0,62,156,0.14) 0%, transparent 70%)`,
          filter: "blur(3px)",
        }}
      />
      {src ? (
        <img
          key={`${whisky.id}-${stage}`}
          src={src}
          alt={whisky.name}
          referrerPolicy="no-referrer"
          onError={() => setStage((s) => s + 1)}
          className="whisky-photo-img"
          style={{
            maxHeight: "100%",
            maxWidth: "100%",
            width: "auto",
            height: "auto",
            objectFit: "contain",
            position: "relative",
            zIndex: 1,
          }}
        />
      ) : (
        <WhiskyPhotoFallback whisky={whisky} />
      )}
    </div>
  );
}

function WhiskyPhotoFallback({ whisky }) {
  // Silhueta elegante de garrafa com a inicial do whisky — usado quando não há foto
  const initial = (whisky.name || "?").charAt(0);
  return (
    <svg
      viewBox="0 0 120 200"
      width="70%"
      height="100%"
      style={{ position: "relative", zIndex: 1 }}
      aria-label={whisky.name}
    >
      <defs>
        <linearGradient id={`gbot-${whisky.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BRAND.primary} stopOpacity="0.92" />
          <stop offset="100%" stopColor={BRAND.primaryDark} stopOpacity="1" />
        </linearGradient>
      </defs>
      <path
        d="M 50 12 L 70 12 L 70 52 Q 88 62, 88 92 L 88 180 Q 88 192, 76 192 L 44 192 Q 32 192, 32 180 L 32 92 Q 32 62, 50 52 Z"
        fill={`url(#gbot-${whisky.id})`}
      />
      <rect x="38" y="100" width="44" height="44" fill="#FFFFFF" opacity="0.95" rx="2" />
      <text
        x="60" y="130"
        textAnchor="middle"
        fontFamily="'Poppins', sans-serif"
        fontSize="22"
        fontWeight="800"
        fill={BRAND.primary}
      >
        {initial}
      </text>
    </svg>
  );
}

function FichaRow({ label, value }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "80px 1fr",
        gap: "1rem",
        alignItems: "baseline",
        paddingBottom: ".6rem",
        borderBottom: `1px dashed ${BRAND.border}`,
      }}
    >
      <div
        style={{
          fontSize: 10,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: BRAND.primary,
          fontWeight: 700,
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: 14, color: BRAND.text, lineHeight: 1.4 }}>
        {value}
      </div>
    </div>
  );
}

function TastingBlock({ number, title, instruction, children }) {
  return (
    <div style={{ marginBottom: "2.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: ".4rem" }}>
        <span
          style={{
            background: BRAND.primary, color: "#fff",
            fontSize: 12, fontWeight: 700, letterSpacing: 1,
            padding: ".25rem .65rem", borderRadius: 4,
          }}
        >
          {number}
        </span>
        <h3
          style={{
            fontFamily: "'Poppins', sans-serif", fontSize: 24, fontWeight: 700,
            margin: 0, letterSpacing: "-0.02em", color: BRAND.text,
          }}
        >
          {title}
        </h3>
      </div>
      <p style={{ fontSize: 13.5, color: BRAND.textMuted, margin: 0, marginLeft: "3.1rem", marginBottom: "1rem" }}>
        {instruction}
      </p>
      <div style={{ marginLeft: "3.1rem" }}>{children}</div>
    </div>
  );
}

function ChipGrid({ items, selected, onToggle, showHint }) {
  const [rippling, setRippling] = useState(null);

  const handleClick = (id) => {
    setRippling(id);
    onToggle(id);
    setTimeout(() => setRippling(null), 500);
  };

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}>
      {items.map((it) => {
        const isOn = selected.includes(it.id);
        const isRippling = rippling === it.id;
        return (
          <button
            key={it.id}
            onClick={() => handleClick(it.id)}
            className={`chip ${isOn ? "chip-on" : ""} ${isRippling ? "chip-pop" : ""}`}
            style={{
              position: "relative",
              padding: ".6rem 1.1rem",
              paddingLeft: isOn ? "2.1rem" : "1.1rem",
              background: isOn ? BRAND.primary : BRAND.bg,
              color: isOn ? "#fff" : BRAND.text,
              border: `1.5px solid ${isOn ? BRAND.primary : BRAND.border}`,
              borderRadius: 99, cursor: "pointer",
              fontSize: 13, fontFamily: "'Poppins', sans-serif",
              fontWeight: isOn ? 500 : 400,
              transition: "all .25s cubic-bezier(.2,.8,.2,1)",
              display: "flex", flexDirection: "column", alignItems: "flex-start",
              lineHeight: 1.2, minWidth: showHint ? 130 : undefined,
              overflow: "hidden",
            }}
          >
            {isOn && (
              <span
                className="chip-check"
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 14,
                  height: 14,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Check size={12} strokeWidth={3.5} color="#fff" />
              </span>
            )}
            {isRippling && <span className="chip-ripple" aria-hidden />}
            <span style={{ position: "relative", zIndex: 1 }}>{it.label}</span>
            {showHint && it.hint && (
              <span style={{ fontSize: 10.5, opacity: 0.85, marginTop: 2, fontWeight: 400, position: "relative", zIndex: 1 }}>
                {it.hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function StarPicker({ value, onChange }) {
  const [burstAt, setBurstAt] = useState(null);
  const handleClick = (n) => {
    setBurstAt(n);
    onChange(n);
    setTimeout(() => setBurstAt(null), 600);
  };
  return (
    <div style={{ display: "flex", gap: ".4rem" }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const isOn = n <= value;
        const isBurst = burstAt === n;
        return (
          <button
            key={n}
            onClick={() => handleClick(n)}
            className={`star-btn ${isBurst ? "star-burst" : ""}`}
            style={{
              position: "relative",
              background: "transparent", border: "none", cursor: "pointer", padding: 4,
              color: isOn ? BRAND.primary : BRAND.borderStrong,
              transition: "all .3s cubic-bezier(.34,1.56,.64,1)",
              transform: isOn ? "scale(1.08)" : "scale(1)",
            }}
          >
            <Star size={36} strokeWidth={1.5} fill={isOn ? BRAND.primary : "transparent"} />
            {isBurst && (
              <>
                <span className="star-ring" />
                <span className="star-spark star-spark-1" />
                <span className="star-spark star-spark-2" />
                <span className="star-spark star-spark-3" />
                <span className="star-spark star-spark-4" />
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- QUESTIONNAIRE ---------- */
function Questionnaire({ value, setValue, onBack, onNext }) {
  const valid =
    value.destiladoFav &&
    value.preferencia &&
    value.sabores.length > 0 &&
    value.objetivo;

  const toggleSavor = (id) => {
    setValue({
      ...value,
      sabores: value.sabores.includes(id) ? value.sabores.filter((x) => x !== id) : [...value.sabores, id],
    });
  };

  return (
    <section className="fade-in" style={{ padding: "1rem 0" }}>
      <SectionHeader
        kicker="Ato 04"
        title={<>A última <span style={{ color: BRAND.primary }}>calibração</span>.</>}
        subtitle="Quatro perguntas rápidas para refinar o algoritmo e encontrar o destilado certo para você."
      />

      <QBlock title="Qual é o seu destilado favorito?">
        <Segmented
          options={[
            { id: "whisky", label: "Whisky", desc: "Carvalho, especiarias" },
            { id: "rum", label: "Rum", desc: "Caramelo, tropical" },
            { id: "cachaca", label: "Cachaça", desc: "Cana, terroir brasileiro" },
          ]}
          value={value.destiladoFav}
          onChange={(id) => setValue({ ...value, destiladoFav: id })}
        />
      </QBlock>

      <QBlock title="Qual intensidade te chama?">
        <Segmented
          options={[
            { id: "leve", label: "Leve", desc: "Floral, delicado" },
            { id: "equilibrado", label: "Equilibrado", desc: "O meio-termo" },
            { id: "intenso", label: "Intenso", desc: "Potente, marcante" },
          ]}
          value={value.preferencia}
          onChange={(id) => setValue({ ...value, preferencia: id })}
        />
      </QBlock>

      <QBlock title="Quais sabores te seduzem?">
        <ChipGrid
          items={[
            { id: "doce", label: "Doce" },
            { id: "frutado", label: "Frutado" },
            { id: "amadeirado", label: "Amadeirado" },
            { id: "defumado", label: "Defumado" },
          ]}
          selected={value.sabores}
          onToggle={toggleSavor}
        />
      </QBlock>

      <QBlock title="Qual é o seu objetivo hoje?">
        <Segmented
          options={[
            { id: "facil", label: "Fácil", desc: "Descontrair" },
            { id: "complexo", label: "Complexo", desc: "Estudar e descobrir" },
            { id: "marcante", label: "Marcante", desc: "Uma ocasião especial" },
          ]}
          value={value.objetivo}
          onChange={(id) => setValue({ ...value, objetivo: id })}
        />
      </QBlock>

      <NavRow onBack={onBack} onNext={onNext} nextDisabled={!valid} nextLabel="Revelar meu perfil" />
    </section>
  );
}

function QBlock({ title, children }) {
  return (
    <div style={{ marginBottom: "2.5rem" }}>
      <h3
        style={{
          fontFamily: "'Poppins', sans-serif", fontSize: 22, fontWeight: 700,
          marginBottom: "1rem", letterSpacing: "-0.02em", color: BRAND.text,
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${options.length}, 1fr)`, gap: ".5rem" }}>
      {options.map((o) => {
        const on = value === o.id;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={`seg-btn ${on ? "seg-on" : ""}`}
            style={{
              position: "relative",
              padding: "1rem 1.1rem",
              background: on ? BRAND.soft : BRAND.bg,
              border: `1.5px solid ${on ? BRAND.primary : BRAND.border}`,
              borderRadius: 8, color: BRAND.text, cursor: "pointer",
              textAlign: "left", transition: "all .25s cubic-bezier(.2,.8,.2,1)",
              fontFamily: "'Poppins', sans-serif",
              overflow: "hidden",
            }}
          >
            {on && (
              <span
                aria-hidden
                className="seg-accent"
                style={{
                  position: "absolute",
                  left: 0, top: 0, bottom: 0,
                  width: 3,
                  background: BRAND.primary,
                }}
              />
            )}
            <div style={{ fontSize: 15, color: on ? BRAND.primary : BRAND.text, fontWeight: 600 }}>{o.label}</div>
            <div style={{ fontSize: 12, color: BRAND.textMuted, marginTop: 2 }}>{o.desc}</div>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- RESULT ---------- */
function Confetti() {
  // Confete azul elegante (on-brand) — sutil, aparece só uma vez
  const pieces = useMemo(() => {
    const out = [];
    const colors = [BRAND.primary, BRAND.secondary, BRAND.soft, "#FFFFFF"];
    for (let i = 0; i < 32; i++) {
      out.push({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.4 + Math.random() * 1.6,
        rotate: Math.random() * 360,
        color: colors[i % colors.length],
        size: 6 + Math.random() * 6,
        drift: (Math.random() - 0.5) * 140,
      });
    }
    return out;
  }, []);

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 0,
      }}
    >
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            position: "absolute",
            top: -20,
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.4,
            background: p.color,
            borderRadius: 2,
            "--drift": `${p.drift}px`,
            "--rot": `${p.rotate}deg`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}

function Result({ user, regua, resultado, badges, saved, tastings, onRestart }) {
  const { perfil, recomendacao } = resultado;
  return (
    <section className="fade-in" style={{ padding: "1rem 0", position: "relative" }}>
      <Confetti />
      <div style={{ textAlign: "center", padding: "1rem 0 3rem" }}>
        <div
          style={{
            display: "inline-block", fontSize: 11, letterSpacing: 4,
            textTransform: "uppercase", color: BRAND.primary,
            marginBottom: "1.25rem", padding: ".4rem 1rem",
            background: BRAND.soft, borderRadius: 99, fontWeight: 600,
          }}
        >
          Seu perfil
        </div>
        <h1
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontSize: "clamp(2.4rem, 6vw, 4rem)", fontWeight: 700,
            margin: 0, lineHeight: 1.05, letterSpacing: "-0.035em",
            animation: "fadeUp .8s both", color: BRAND.text,
          }}
        >
          {user.nome.split(" ")[0]}, você é
          <br />
          <span style={{ color: BRAND.primary }}>{perfil.name}</span>
        </h1>
        <p
          style={{
            marginTop: "1.5rem", maxWidth: 600, margin: "1.5rem auto 0",
            fontSize: 17, lineHeight: 1.6, color: BRAND.textMuted,
          }}
        >
          {perfil.essence}
        </p>

        <div style={{ display: "flex", gap: ".5rem", justifyContent: "center", marginTop: "1.5rem", flexWrap: "wrap" }}>
          {perfil.traits.map((t) => (
            <span
              key={t}
              style={{
                fontSize: 11.5, letterSpacing: 1, padding: ".5rem 1rem",
                border: `1.5px solid ${BRAND.primary}`, color: BRAND.primary,
                borderRadius: 99, fontWeight: 600, background: BRAND.bg,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          background: `linear-gradient(135deg, ${BRAND.primary} 0%, ${BRAND.primaryDark} 100%)`,
          padding: "3rem 2rem", borderRadius: 12, color: "#fff",
          marginBottom: "3rem", position: "relative", overflow: "hidden",
          animation: "fadeUp 1s .2s both",
        }}
      >
        <div aria-hidden style={{ position: "absolute", top: -60, right: -60, width: 220, height: 220, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <div aria-hidden style={{ position: "absolute", bottom: -80, left: -80, width: 260, height: 260, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />

        <div style={{ position: "relative", textAlign: "center" }}>
          <div
            style={{
              display: "inline-block", fontSize: 10, letterSpacing: 3,
              textTransform: "uppercase", background: "rgba(255,255,255,0.15)",
              padding: ".45rem 1rem", borderRadius: 99, fontWeight: 600,
              marginBottom: "1.25rem",
            }}
          >
            {labelFeitoParaVoce(resultado.destiladoFav)}
          </div>

          <div
            style={{
              fontSize: 11, letterSpacing: 3, textTransform: "uppercase",
              opacity: 0.7, marginBottom: ".4rem", fontWeight: 500,
            }}
          >
            {recomendacao.reguaName || regua.name}
          </div>

          <h2
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 800,
              margin: 0, lineHeight: 1.05, letterSpacing: "-0.035em",
            }}
          >
            {recomendacao.name}
          </h2>
          <div style={{ fontSize: 16, marginTop: ".5rem", opacity: 0.9, fontWeight: 400 }}>
            {recomendacao.subtitle}
          </div>

          <div style={{ maxWidth: 540, margin: "2rem auto 0", fontSize: 15, lineHeight: 1.65, opacity: 0.95 }}>
            <strong style={{ fontWeight: 600 }}>Por que este rótulo: </strong>
            ele traduz diretamente o que seu paladar revelou. {recomendacao.notes}{" "}
            — um espelho do perfil <strong>{perfil.name}</strong>.
          </div>

          <div style={{ marginTop: "2rem", display: "flex", justifyContent: "center", gap: ".75rem", flexWrap: "wrap" }}>
            <button
              onClick={() => alert(`Próxima experiência sugerida:\n\n• Régua ${suggestNext(regua.id)}\n• Foco: explorar o extremo oposto do seu perfil.`)}
              className="cta-ghost-white"
              style={{
                background: "transparent", color: "#fff",
                border: "1.5px solid rgba(255,255,255,0.45)",
                padding: "1rem 1.75rem", fontSize: 13, letterSpacing: 1,
                textTransform: "uppercase", fontWeight: 500, cursor: "pointer",
                fontFamily: "'Poppins', sans-serif", transition: "all .2s",
              }}
            >
              Próxima experiência
            </button>
          </div>
        </div>
      </div>

      <NoteComparison tastings={tastings} regua={regua} />

      <ReguaDeepDive regua={regua} />

      <div style={{ marginBottom: "2rem" }}>
        <div
          style={{
            fontSize: 11, letterSpacing: 3, textTransform: "uppercase",
            color: BRAND.primary, fontWeight: 600, marginBottom: "1rem",
          }}
        >
          Conquistas desta jornada
        </div>
        <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
          {badges.map((b) => (
            <div
              key={b.id}
              style={{
                display: "flex", alignItems: "center", gap: ".6rem",
                padding: ".6rem 1.1rem",
                border: `1.5px solid ${BRAND.border}`, background: BRAND.bg,
                borderRadius: 99,
              }}
            >
              <span style={{ fontSize: 18 }}>{b.icon}</span>
              <span style={{ fontSize: 13, color: BRAND.text, fontWeight: 500 }}>{b.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          padding: "1.4rem 1.5rem", background: BRAND.soft, borderRadius: 10,
          fontSize: 13.5, lineHeight: 1.55, marginBottom: "2rem",
          display: "flex", alignItems: "flex-start", gap: "1rem", color: BRAND.text,
        }}
      >
        <ShieldCheck size={22} color={BRAND.primary} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <div style={{ color: BRAND.primary, fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>
            {saved ? "Perfil salvo" : "Salvando..."}
          </div>
          Seu perfil sensorial, sua recomendação e o histórico desta jornada foram registrados no cadastro
          <strong style={{ color: BRAND.primary, fontWeight: 600 }}> {user.email}</strong>. Na sua próxima visita à Casa,
          nosso sommelier já saberá por onde continuar.
        </div>
      </div>

      <div style={{ textAlign: "center", marginTop: "3rem" }}>
        <GhostButton onClick={onRestart}>
          <ArrowLeft size={15} /> Recomeçar a jornada
        </GhostButton>
        <div style={{ marginTop: "3rem", display: "flex", alignItems: "center", gap: ".75rem", justifyContent: "center" }}>
          <CasaLogo height={20} />
          <div style={{ fontSize: 11, color: BRAND.textFaint, fontWeight: 500 }}>
            · Consuma com moderação
          </div>
        </div>
      </div>
    </section>
  );
}

function NoteComparison({ tastings, regua }) {
  // Para cada whisky que o usuário degustou nesta régua, mostra:
  // - Foto + nome
  // - Notas que ELE marcou (naquele whisky específico)
  // - Notas reais da ficha oficial
  // - Destaque nas que coincidem
  const whiskiesComTastings = (regua?.whiskies || []).filter((w) => tastings[w.id]);
  if (whiskiesComTastings.length === 0) return null;

  return (
    <div
      style={{
        marginBottom: "2.5rem",
        padding: "1.75rem",
        background: BRAND.bg,
        border: `1px solid ${BRAND.border}`,
        borderRadius: 12,
      }}
    >
      <div
        style={{
          fontSize: 11, letterSpacing: 3, textTransform: "uppercase",
          color: BRAND.primary, fontWeight: 600, marginBottom: ".3rem",
        }}
      >
        Seu paladar vs a ficha oficial
      </div>
      <h3
        style={{
          fontFamily: "'Poppins', sans-serif", fontSize: 22, fontWeight: 700,
          margin: 0, marginBottom: "1.5rem", letterSpacing: "-0.02em", color: BRAND.text,
        }}
      >
        Como suas impressões se comparam às notas do mestre
      </h3>

      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        {whiskiesComTastings.map((w) => (
          <WhiskyComparisonRow key={w.id} whisky={w} tasting={tastings[w.id]} />
        ))}
      </div>
    </div>
  );
}

function WhiskyComparisonRow({ whisky, tasting }) {
  // Coleta aromas/sabores que o usuário marcou PARA ESTE whisky
  const userNoteIds = new Set([
    ...(tasting?.aroma || []),
    ...(tasting?.sabor || []),
  ]);
  const userNotes = AROMAS.filter((a) => userNoteIds.has(a.id));

  // Extrai termos da ficha oficial
  const realText = [whisky.aroma || "", whisky.paladar || ""].join(" · ");
  const realNotes = realText
    .split(/[,;·]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 40);

  // Match por label ou hint
  const realLower = realText.toLowerCase();
  const matchedIds = new Set(
    userNotes
      .filter((n) => {
        const label = n.label.toLowerCase();
        const hint = (n.hint || "").toLowerCase();
        if (realLower.includes(label)) return true;
        return hint.split(",").map((p) => p.trim()).filter(Boolean).some((p) => realLower.includes(p));
      })
      .map((m) => m.id)
  );
  const matchCount = matchedIds.size;
  const percent = userNotes.length > 0 ? Math.round((matchCount / userNotes.length) * 100) : 0;

  return (
    <div
      style={{
        padding: "1.25rem",
        background: BRAND.bgTint,
        borderRadius: 10,
        border: `1px solid ${BRAND.border}`,
      }}
    >
      {/* Cabeçalho do whisky */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
        <div style={{ width: 56, height: 72, flexShrink: 0 }}>
          <WhiskyPhoto whisky={whisky} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: BRAND.text, letterSpacing: "-0.02em" }}>
            {whisky.name}
          </div>
          <div style={{ fontSize: 12.5, color: BRAND.textMuted, marginTop: 2 }}>
            {whisky.subtitle}
          </div>
        </div>
        {userNotes.length > 0 && (
          <div
            style={{
              textAlign: "right",
              fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase",
              color: BRAND.primary, fontWeight: 700,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>
              {percent}%
            </div>
            <div style={{ fontSize: 9, marginTop: 2 }}>de afinidade</div>
          </div>
        )}
      </div>

      {/* Grade de comparação */}
      <div
        className="comparison-grid"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}
      >
        <div>
          <div
            style={{
              fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase",
              color: BRAND.textMuted, fontWeight: 700, marginBottom: ".5rem",
            }}
          >
            Você percebeu
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: ".35rem" }}>
            {userNotes.length === 0 && (
              <span style={{ fontSize: 12, color: BRAND.textFaint, fontStyle: "italic" }}>
                Sem notas registradas.
              </span>
            )}
            {userNotes.map((n) => {
              const hit = matchedIds.has(n.id);
              return (
                <span
                  key={n.id}
                  style={{
                    fontSize: 11.5,
                    padding: ".35rem .75rem",
                    borderRadius: 99,
                    fontWeight: 500,
                    background: hit ? BRAND.primary : BRAND.bg,
                    color: hit ? "#fff" : BRAND.text,
                    border: `1.5px solid ${hit ? BRAND.primary : BRAND.borderStrong}`,
                    display: "inline-flex", alignItems: "center", gap: ".3rem",
                  }}
                >
                  {hit && <Check size={11} strokeWidth={3.5} />}
                  {n.label}
                </span>
              );
            })}
          </div>
        </div>

        <div>
          <div
            style={{
              fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase",
              color: BRAND.textMuted, fontWeight: 700, marginBottom: ".5rem",
            }}
          >
            Ficha oficial
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: ".35rem" }}>
            {realNotes.map((n, i) => (
              <span
                key={i}
                style={{
                  fontSize: 11.5,
                  padding: ".35rem .75rem",
                  borderRadius: 99,
                  fontWeight: 500,
                  background: BRAND.bg,
                  color: BRAND.text,
                  border: `1.5px solid ${BRAND.borderStrong}`,
                }}
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReguaDeepDive({ regua }) {
  // Narrativa adicional sobre cada whisky/destilado para enriquecer o final
  const deepDive = {
    macallan12dc: "Envelhecido em barris americanos ex-bourbon e europeus ex-sherry. A combinação dos dois carvalhos é a assinatura da casa e dá ao 12 anos sua cor âmbar característica.",
    macallan12sh: "Envelhecido exclusivamente em barris de sherry oloroso espanhóis. Mais denso e escuro que o Double Cask, entrega um perfil profundo de frutas passas e madeira tostada.",
    macallan15dc: "Três anos a mais de contato com o carvalho transformam o 15 anos em uma expressão mais estruturada, com camadas de canela, figo e chocolate que só o tempo constrói.",
    chita: "Único single grain da Suntory, destilado em alambique contínuo e envelhecido em barris americanos, espanhóis e de vinho. Pensado para ser o highball perfeito.",
    hibiki: "O blended malt mais premiado do Japão. Harmoniza maltes de Yamazaki e Hakushu com single grain de Chita, todos envelhecidos em carvalho mizunara japonês.",
    yamazaki: "A destilaria mais antiga do Japão, fundada em 1923 por Shinjiro Torii. O Distiller's Reserve combina maltes de barris de sherry e mizunara para expressar a essência da casa.",
    havana3: "O rum cubano clássico, envelhecido três anos em barris de carvalho americano. Base técnica do mojito e do daiquiri originais de Havana.",
    zacapa23: "Envelhecido a 2.300 metros de altitude na Guatemala, pelo sistema solera — mistura de rums de 6 a 23 anos. Doçura e complexidade únicas no mundo do rum.",
    diplomatico: "Rum venezuelano produzido com cana de açúcar e mel de cana. Envelhecido até 12 anos em barris de bourbon, malte e sherry, resultando em um perfil intenso e encorpado.",
    weberprata: "Destilada no Rio Grande do Sul a partir de cana selecionada e fermentação natural. Uma das cachaças de alambique mais respeitadas do Brasil, sem envelhecimento para preservar o frescor.",
    seletaouro: "De Salinas, Minas Gerais, coração da cachaça artesanal brasileira. Envelhecimento moderado em madeiras mineiras, entregando equilíbrio entre o caráter vegetal da cana e a doçura da madeira.",
    valeverde12: "Envelhecida por 12 anos em tonéis de carvalho europeu e bálsamo. Uma cachaça de guarda, comparável em estrutura a um bom whisky.",
    chivas18: "Blend de mais de 85 maltes, cada um com pelo menos 18 anos. Criado pelo master blender Colin Scott, referência em suavidade e riqueza aromática.",
    dewars15: "The Monarch — assinatura da casa Dewar's. Recebe um double aging: após o blending, volta aos barris para amalgamar os sabores. Rótulo três vezes eleito melhor blend do mundo.",
    jwgreen: "Único Johnnie Walker feito apenas com single malts — quatro deles: Talisker, Linkwood, Cragganmore e Caol Ila. Uma alternativa mais complexa ao Black Label.",
    evanwilliams: "Bourbon de Kentucky, envelhecido no mínimo quatro anos. Recebe o nome do fundador da primeira destilaria comercial do estado, em 1783. Excelente custo-benefício para bourbon.",
    woodford: "Produzido em uma destilaria histórica fundada em 1812. Único bourbon triplamente destilado em alambiques de cobre, com mash bill generosa em centeio.",
    sazerac: "O rye que dá nome ao coquetel Sazerac, criado em Nova Orleans no século XIX. Rico em centeio, seco e picante, é o rye favorito de bartenders clássicos.",
  };

  return (
    <div
      style={{
        marginBottom: "2.5rem",
        padding: "1.75rem",
        background: BRAND.bg,
        border: `1px solid ${BRAND.border}`,
        borderRadius: 12,
      }}
    >
      <div
        style={{
          fontSize: 11, letterSpacing: 3, textTransform: "uppercase",
          color: BRAND.primary, fontWeight: 600, marginBottom: ".3rem",
        }}
      >
        Sobre a régua {regua?.name || ""}
      </div>
      <h3
        style={{
          fontFamily: "'Poppins', sans-serif", fontSize: 22, fontWeight: 700,
          margin: 0, marginBottom: ".5rem", letterSpacing: "-0.02em", color: BRAND.text,
        }}
      >
        Conheça cada rótulo em profundidade
      </h3>
      <p style={{ fontSize: 14, color: BRAND.textMuted, lineHeight: 1.55, margin: 0, marginBottom: "1.5rem" }}>
        {regua?.description}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {(regua?.whiskies || []).map((w) => (
          <div
            key={w.id}
            style={{
              padding: "1.25rem",
              background: BRAND.bgTint,
              borderRadius: 10,
              borderLeft: `3px solid ${BRAND.primary}`,
            }}
          >
            <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
              <div style={{ width: 48, height: 64, flexShrink: 0 }}>
                <WhiskyPhoto whisky={w} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
                    color: BRAND.primary, fontWeight: 700, marginBottom: 2,
                  }}
                >
                  {w.origin}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: BRAND.text, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
                  {w.name}
                </div>
                <div style={{ fontSize: 12.5, color: BRAND.textMuted, fontWeight: 500, marginTop: 2 }}>
                  {w.subtitle}
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, color: BRAND.text, marginTop: ".75rem", marginBottom: 0 }}>
                  {deepDive[w.id] || `Produzido em ${w.origin}, este rótulo revela ${(w.aroma || "").toLowerCase()} no nariz e ${(w.paladar || "").toLowerCase()} no paladar.`}
                </p>

                {/* Ficha técnica resumida — só aqui no final, nunca durante a degustação */}
                <div
                  style={{
                    marginTop: ".9rem",
                    paddingTop: ".9rem",
                    borderTop: `1px dashed ${BRAND.border}`,
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                    gap: ".6rem 1rem",
                  }}
                >
                  {w.aroma && (
                    <div>
                      <div style={{ fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase", color: BRAND.textMuted, fontWeight: 700 }}>
                        Aroma
                      </div>
                      <div style={{ fontSize: 12.5, color: BRAND.text, marginTop: 2 }}>{w.aroma}</div>
                    </div>
                  )}
                  {w.paladar && (
                    <div>
                      <div style={{ fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase", color: BRAND.textMuted, fontWeight: 700 }}>
                        Paladar
                      </div>
                      <div style={{ fontSize: 12.5, color: BRAND.text, marginTop: 2 }}>{w.paladar}</div>
                    </div>
                  )}
                  {w.final && (
                    <div>
                      <div style={{ fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase", color: BRAND.textMuted, fontWeight: 700 }}>
                        Final
                      </div>
                      <div style={{ fontSize: 12.5, color: BRAND.text, marginTop: 2 }}>{w.final}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function labelFeitoParaVoce(destiladoFav) {
  // Título adapta para o destilado escolhido
  if (destiladoFav === "rum") return "O rum feito para você";
  if (destiladoFav === "cachaca") return "A cachaça feita para você";
  return "O whisky feito para você";
}

function suggestNext(currentId) {
  const order = ["macallan", "suntory", "rum", "cachaca", "blended", "american"];
  const names = {
    macallan: "Macallan Signature",
    suntory: "Suntory Harmony",
    rum: "Rum Heritage",
    cachaca: "Cachaça Brasilidade",
    blended: "Blended Prestige",
    american: "American Oak Experience",
  };
  const i = order.indexOf(currentId);
  return names[order[(i + 1) % order.length]];
}

function SectionHeader({ kicker, title, subtitle }) {
  return (
    <div>
      <div
        style={{
          display: "inline-block", fontSize: 11, letterSpacing: 3,
          textTransform: "uppercase", color: BRAND.primary,
          marginBottom: "1rem", padding: ".4rem .9rem",
          background: BRAND.soft, borderRadius: 99, fontWeight: 600,
        }}
      >
        {kicker}
      </div>
      <h2
        style={{
          fontFamily: "'Poppins', sans-serif",
          fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 700,
          margin: 0, lineHeight: 1.05, letterSpacing: "-0.035em", color: BRAND.text,
        }}
      >
        {title}
      </h2>
      <p style={{ fontSize: 15.5, lineHeight: 1.55, marginTop: "1rem", color: BRAND.textMuted, maxWidth: 560 }}>
        {subtitle}
      </p>
    </div>
  );
}

function NavRow({ onBack, onNext, nextDisabled, nextLabel = "Continuar", hideNext }) {
  return (
    <div
      style={{
        marginTop: "3rem", display: "flex", alignItems: "center",
        justifyContent: "space-between", gap: "1rem", flexWrap: "wrap",
      }}
    >
      <GhostButton onClick={onBack}>
        <ArrowLeft size={15} /> Voltar
      </GhostButton>
      {!hideNext && (
        <PrimaryButton onClick={onNext} disabled={nextDisabled}>
          {nextLabel} <ArrowRight size={16} />
        </PrimaryButton>
      )}
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, size = "md" }) {
  const pad = size === "lg" ? "1.1rem 2rem" : "1rem 1.7rem";
  const fs = size === "lg" ? 14 : 13;
  return (
    <button
      onClick={onClick} disabled={disabled} className="primary-btn"
      style={{
        display: "inline-flex", alignItems: "center", gap: ".6rem",
        padding: pad,
        background: BRAND.primary, color: "#fff", border: "none", borderRadius: 0,
        fontSize: fs, letterSpacing: 1.2, textTransform: "uppercase",
        fontFamily: "'Poppins', sans-serif", fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.35 : 1, transition: "all .2s",
        position: "relative", overflow: "hidden",
      }}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick }) {
  return (
    <button
      onClick={onClick} className="ghost-btn"
      style={{
        display: "inline-flex", alignItems: "center", gap: ".5rem",
        padding: ".9rem 1.4rem",
        background: BRAND.soft, border: "none", color: BRAND.text,
        borderRadius: 99,
        fontSize: 12, letterSpacing: 1, textTransform: "uppercase",
        fontFamily: "'Poppins', sans-serif", fontWeight: 500,
        cursor: "pointer", transition: "all .2s",
      }}
    >
      {children}
    </button>
  );
}

const inputStyle = {
  width: "100%", padding: "1rem 1.3rem",
  background: BRAND.soft, border: `1.5px solid transparent`,
  borderRadius: 30, color: BRAND.text,
  fontSize: 15, fontFamily: "'Poppins', sans-serif", fontWeight: 400,
  outline: "none", transition: "all .2s",
};

const atmosphereStyle = {
  position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1,
  background: `
    radial-gradient(ellipse 700px 500px at 85% -10%, rgba(0,62,156,0.08), transparent 60%),
    radial-gradient(ellipse 600px 400px at 15% 110%, rgba(13,110,253,0.06), transparent 60%)
  `,
};

const dotPatternStyle = {
  position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1, opacity: 0.4,
  backgroundImage: `radial-gradient(circle, ${BRAND.borderStrong} 1px, transparent 1px)`,
  backgroundSize: "26px 26px",
  maskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black, transparent)",
  WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black, transparent)",
};

const css = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .fade-in { animation: fadeUp .7s cubic-bezier(.2,.8,.2,1); }

  .primary-btn:hover:not(:disabled) {
    background: ${BRAND.primaryDark};
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(0,62,156,0.28);
  }
  .primary-btn:active:not(:disabled) { transform: translateY(0); }

  .ghost-btn:hover { background: ${BRAND.softDark}; }

  .cta-white:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,0,0,0.18); }
  .cta-ghost-white:hover { background: rgba(255,255,255,0.12); border-color: #fff; }

  .regua-card:hover {
    border-color: ${BRAND.primary} !important;
    transform: translateY(-3px);
    box-shadow: 0 14px 32px rgba(0,62,156,0.12);
  }
  .regua-card:hover .regua-glow { opacity: 1; }

  .destilado-card:hover:not(.destilado-on) {
    border-color: ${BRAND.primary};
    transform: translateY(-3px);
    box-shadow: 0 14px 32px rgba(0,62,156,0.12);
  }
  .destilado-card:active {
    transform: translateY(-1px) scale(.99);
  }

  /* Floating actions */
  .floating-back:hover {
    background: ${BRAND.soft};
    transform: translateY(-1px);
    box-shadow: 0 10px 24px rgba(0,62,156,0.18);
  }
  .floating-back:active { transform: scale(.95); }

  .floating-guide:hover {
    background: ${BRAND.primaryDark};
    transform: translateY(-2px);
    box-shadow: 0 14px 32px rgba(0,62,156,0.45);
  }
  .floating-guide:active { transform: scale(.97); }

  /* Modal */
  .modal-backdrop { animation: modalFade .25s ease-out; }
  @keyframes modalFade {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  .modal-content { animation: modalPop .35s cubic-bezier(.2,.9,.3,1.2); }
  @keyframes modalPop {
    from { opacity: 0; transform: translateY(12px) scale(.96); }
    to   { opacity: 1; transform: translateY(0)    scale(1); }
  }

  @media (max-width: 640px) {
    .floating-guide {
      bottom: 16px !important;
      right: 16px !important;
      padding: .75rem 1rem !important;
      font-size: 12px !important;
    }
    .floating-back {
      top: 70px !important;
      left: 12px !important;
      width: 40px !important;
      height: 40px !important;
    }
  }

  .pillar-card:hover {
    border-color: ${BRAND.primary};
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(0,62,156,0.08);
  }

  .chip:hover { border-color: ${BRAND.primary}; }

  input::placeholder { color: ${BRAND.textFaint}; font-weight: 400; }
  input:focus {
    border-color: ${BRAND.primary} !important;
    background: #fff !important;
    box-shadow: 0 0 0 4px rgba(0,62,156,0.08);
  }

  .badge-pulse { animation: pulseGlow 2.4s ease-in-out infinite; }
  @keyframes pulseGlow {
    0%, 100% { box-shadow: 0 0 0 0 rgba(0,62,156,0.35); }
    50%      { box-shadow: 0 0 0 7px rgba(0,62,156,0); }
  }

  @keyframes drawLine {
    from { stroke-dashoffset: 400; }
    to   { stroke-dashoffset: 0; }
  }
  .underline-draw {
    stroke-dasharray: 400;
    stroke-dashoffset: 400;
    animation: drawLine 1.4s .9s cubic-bezier(.2,.8,.2,1) forwards;
  }

  button:focus-visible {
    outline: 2px solid ${BRAND.primary};
    outline-offset: 3px;
  }

  /* Logo oficial embutido — SVG ocupa todo o container e herda a cor */
  .casa-logo-inline svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .casa-logo-inline svg .st0,
  .casa-logo-inline svg path,
  .casa-logo-inline svg polygon {
    fill: currentColor;
  }

  @media (max-width: 640px) {
    .whisky-card {
      grid-template-columns: 1fr !important;
      gap: 1.25rem !important;
      padding: 1.25rem !important;
    }
    .whisky-photo-wrap {
      max-width: 240px;
      margin: 0 auto;
      aspect-ratio: 1 / 1 !important;
    }
    .comparison-grid {
      grid-template-columns: 1fr !important;
      gap: 1.5rem !important;
    }
  }

  /* ======================================================
     Efeitos de seleção
     ====================================================== */

  /* CHIPS — ripple + pop ao clicar, check deslizando */
  .chip:hover:not(.chip-on) {
    border-color: ${BRAND.primary};
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0,62,156,0.08);
  }
  .chip.chip-on {
    box-shadow: 0 6px 16px rgba(0,62,156,0.25);
  }
  .chip.chip-pop { animation: chipPop .4s cubic-bezier(.34,1.56,.64,1); }
  @keyframes chipPop {
    0%   { transform: scale(1); }
    40%  { transform: scale(1.06) translateY(-2px); }
    100% { transform: scale(1); }
  }
  .chip-check { animation: checkSlide .35s cubic-bezier(.2,.8,.2,1); }
  @keyframes checkSlide {
    from { opacity: 0; transform: translateY(-50%) translateX(-6px) scale(.5); }
    to   { opacity: 1; transform: translateY(-50%) translateX(0) scale(1); }
  }
  .chip-ripple {
    position: absolute;
    inset: 0;
    border-radius: 99px;
    background: radial-gradient(circle at center, rgba(255,255,255,0.5), transparent 60%);
    animation: rippleExpand .5s ease-out;
    pointer-events: none;
  }
  @keyframes rippleExpand {
    0%   { opacity: 1; transform: scale(.3); }
    100% { opacity: 0; transform: scale(1.4); }
  }

  /* SEGMENTED — barra lateral deslizando */
  .seg-btn:hover:not(.seg-on) {
    border-color: ${BRAND.borderStrong};
    transform: translateY(-1px);
  }
  .seg-on {
    box-shadow: 0 8px 20px rgba(0,62,156,0.12);
  }
  .seg-accent { animation: segSlide .35s cubic-bezier(.2,.8,.2,1); }
  @keyframes segSlide {
    from { transform: scaleY(0); transform-origin: center; }
    to   { transform: scaleY(1); transform-origin: center; }
  }

  /* STARS — burst de brilhos ao clicar */
  .star-btn:hover { transform: scale(1.12) !important; }
  .star-btn:active { transform: scale(.95) !important; }

  .star-ring {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2px solid ${BRAND.primary};
    pointer-events: none;
    animation: starRing .6s cubic-bezier(.2,.8,.2,1);
  }
  @keyframes starRing {
    0%   { opacity: .9; transform: scale(.6); }
    100% { opacity: 0;  transform: scale(1.8); }
  }
  .star-spark {
    position: absolute;
    top: 50%; left: 50%;
    width: 4px; height: 4px;
    border-radius: 50%;
    background: ${BRAND.primary};
    pointer-events: none;
    animation: sparkOut .55s ease-out forwards;
  }
  .star-spark-1 { --sx:  22px; --sy: -22px; }
  .star-spark-2 { --sx: -22px; --sy: -22px; }
  .star-spark-3 { --sx:  22px; --sy:  22px; }
  .star-spark-4 { --sx: -22px; --sy:  22px; }
  @keyframes sparkOut {
    0%   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    100% { opacity: 0; transform: translate(calc(-50% + var(--sx)), calc(-50% + var(--sy))) scale(.2); }
  }

  /* TOAST — nova conquista */
  .badge-toast {
    animation: toastIn .5s cubic-bezier(.34,1.56,.64,1), toastOut .4s 2.8s forwards;
  }
  @keyframes toastIn {
    from { opacity: 0; transform: translateX(40px) scale(.9); }
    to   { opacity: 1; transform: translateX(0)    scale(1); }
  }
  @keyframes toastOut {
    to { opacity: 0; transform: translateX(20px) scale(.95); }
  }
  .toast-ring {
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    border: 2px solid ${BRAND.primary};
    animation: toastRing 1.6s ease-out infinite;
  }
  @keyframes toastRing {
    0%   { opacity: .7; transform: scale(1); }
    100% { opacity: 0;  transform: scale(1.6); }
  }

  /* Card do whisky aparece com fade + leve subida */
  .whisky-card { animation: cardReveal .55s cubic-bezier(.2,.8,.2,1); }
  @keyframes cardReveal {
    from { opacity: 0; transform: translateY(18px) scale(.98); }
    to   { opacity: 1; transform: translateY(0)    scale(1); }
  }
  .whisky-photo-img { animation: photoReveal .8s .15s cubic-bezier(.2,.8,.2,1) both; }
  @keyframes photoReveal {
    from { opacity: 0; transform: translateY(14px); filter: blur(4px); }
    to   { opacity: 1; transform: translateY(0);    filter: blur(0); }
  }

  /* Progresso — shimmer passando de tempos em tempos */
  .progress-shimmer {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg,
      transparent 0%,
      rgba(255,255,255,0) 30%,
      rgba(255,255,255,0.55) 50%,
      rgba(255,255,255,0) 70%,
      transparent 100%);
    animation: shimmerSlide 2.6s ease-in-out infinite;
  }
  @keyframes shimmerSlide {
    0%   { transform: translateX(-100%); }
    60%  { transform: translateX(100%); }
    100% { transform: translateX(100%); }
  }

  /* Régua — pulso ao clicar (click feedback) */
  .regua-card:active {
    transform: translateY(-1px) scale(.99) !important;
    transition: all .1s !important;
  }

  /* Texto do whisky aparece em cascata */
  .whisky-card > div:last-child > * {
    animation: fadeUp .5s both;
  }
  .whisky-card > div:last-child > *:nth-child(1) { animation-delay: .1s; }
  .whisky-card > div:last-child > *:nth-child(2) { animation-delay: .18s; }
  .whisky-card > div:last-child > *:nth-child(3) { animation-delay: .26s; }
  .whisky-card > div:last-child > *:nth-child(4) { animation-delay: .34s; }

  /* Linhas da ficha técnica aparecendo uma por uma */
  .whisky-card > div:last-child > div:last-child > div {
    animation: fichaSlide .5s both;
  }
  .whisky-card > div:last-child > div:last-child > div:nth-child(1) { animation-delay: .35s; }
  .whisky-card > div:last-child > div:last-child > div:nth-child(2) { animation-delay: .45s; }
  .whisky-card > div:last-child > div:last-child > div:nth-child(3) { animation-delay: .55s; }
  @keyframes fichaSlide {
    from { opacity: 0; transform: translateX(-8px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  /* Confetti de celebração na tela de resultado */
  .confetti-piece {
    animation-name: confettiFall;
    animation-timing-function: cubic-bezier(.2,.6,.3,1);
    animation-fill-mode: forwards;
  }
  @keyframes confettiFall {
    0%   { opacity: 0; transform: translate(0, -30px) rotate(0deg); }
    8%   { opacity: 1; }
    100% { opacity: 0; transform: translate(var(--drift), 110vh) rotate(calc(var(--rot) + 540deg)); }
  }`;

// ======================================================================
// MOUNT — renderiza o app na div #root
// ======================================================================
const __rootEl = document.getElementById('root');
ReactDOM.createRoot(__rootEl).render(React.createElement(CasaDaBebidaExperience));

// Remove overlay de loading depois que o app montar
requestAnimationFrame(() => {
  const l = document.getElementById('loading');
  if (l) {
    l.classList.add('fadeout');
    setTimeout(() => l.remove(), 500);
  }
});
