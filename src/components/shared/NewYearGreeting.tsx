import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  RefreshCw,
  Share2,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const wishes = [
  [
    "May this year bring brighter days,",
    "bold ideas, and little wins to celebrate.",
  ],
  [
    "Here's to fresh starts, happy surprises,",
    "and memories you'll treasure for years.",
  ],
  [
    "Wishing you laughter, new adventures,",
    "and every reason to celebrate your progress.",
  ],
];

const cardThemes = {
  midnight: { background: "#101923", accent: "#e6cf98", text: "#fff8e8" },
  evergreen: { background: "#10251f", accent: "#a8dbb7", text: "#f1fff5" },
  sunset: { background: "#3a1e2d", accent: "#ffc18e", text: "#fff4eb" },
  ocean: { background: "#10283a", accent: "#8bd5e8", text: "#effaff" },
} as const;

const cardFonts = {
  classic: "Georgia, serif",
  modern: "Arial, sans-serif",
  elegant: "Palatino Linotype, Book Antiqua, serif",
  playful: "Trebuchet MS, sans-serif",
} as const;

function isCardFont(font: string): font is keyof typeof cardFonts {
  return Object.prototype.hasOwnProperty.call(cardFonts, font);
}

type CardDesign = {
  background: string;
  accent: string;
  text: string;
  font: keyof typeof cardFonts;
  frame: boolean;
  ring: boolean;
  fireworks: boolean;
  sparkles: boolean;
};

const initialCardDesign: CardDesign = {
  ...cardThemes.midnight,
  font: "classic",
  frame: true,
  ring: true,
  fireworks: true,
  sparkles: true,
};

async function createCardImage(svg: SVGSVGElement, year: number) {
  const markup = new XMLSerializer().serializeToString(svg);
  const imageUrl = URL.createObjectURL(
    new Blob([markup], { type: "image/svg+xml;charset=utf-8" }),
  );
  const image = new Image();

  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not render the card."));
      image.src = imageUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1560;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not prepare the card image.");
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const png = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Could not export the card image."));
        }
      }, "image/png");
    });

    return new File([png], `new-year-${year}-wish.png`, {
      type: "image/png",
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function downloadCardImage(file: File) {
  const downloadUrl = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

function NewYearGreeting() {
  const [open, setOpen] = useState(false);
  const [cardOpened, setCardOpened] = useState(false);
  const [year, setYear] = useState(2027);
  const [name, setName] = useState("");
  const [wishIndex, setWishIndex] = useState(0);
  const [wish, setWish] = useState(wishes[0]);
  const [intro, setIntro] = useState("A NEW CHAPTER BEGINS");
  const [greeting, setGreeting] = useState("HAPPY NEW YEAR");
  const [closing, setClosing] = useState("WITH WARM WISHES");
  const [signature, setSignature] = useState("https://thinethwic.netlify.app/");
  const [design, setDesign] = useState<CardDesign>(initialCardDesign);
  const [cardError, setCardError] = useState("");
  const [cardStatus, setCardStatus] = useState("");
  const cardRef = useRef<SVGSVGElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setOpen(true);
  }, []);

  const dismiss = () => setOpen(false);
  const displayedYear = year;
  const recipient = name.trim() || "Someone special";
  const cardTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

  const exportCard = async (share: boolean) => {
    setCardError("");
    setCardStatus("");

    try {
      if (!cardRef.current) {
        throw new Error("The greeting card is not ready yet.");
      }

      const file = await createCardImage(cardRef.current, displayedYear);
      if (share && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Happy New Year ${displayedYear}`,
          text: "A New Year wish for you!",
        });
        return;
      }

      downloadCardImage(file);
      if (share) {
        setCardStatus("Card downloaded. You can share it from your device.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      setCardError(
        share
          ? "Couldn't share the card. Try downloading it instead."
          : "Couldn't create the card image. Please try again.",
      );
    }
  };

  const updateDesign = <Key extends keyof CardDesign>(
    key: Key,
    value: CardDesign[Key],
  ) => setDesign((current) => ({ ...current, [key]: value }));

  const applyCardTheme = (theme: keyof typeof cardThemes) => {
    setDesign((current) => ({ ...current, ...cardThemes[theme] }));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) dismiss();
      }}
    >
      <DialogContent className="new-year-card-dialog max-h-[calc(100dvh-2rem)] overflow-y-auto border-0 bg-transparent p-0 shadow-none sm:max-w-2xl">
        <AnimatePresence mode="wait" initial={false}>
          {!cardOpened ? (
            <motion.section
              key="cover"
              initial={{
                opacity: 0,
                rotateY: shouldReduceMotion ? 0 : -14,
                y: shouldReduceMotion ? 0 : 16,
              }}
              animate={{ opacity: 1, rotateY: 0, y: 0 }}
              exit={{ opacity: 0, rotateY: shouldReduceMotion ? 0 : 12 }}
              transition={cardTransition}
              className="relative isolate mx-auto flex min-h-[460px] w-full max-w-xl flex-col items-center justify-between overflow-hidden rounded-[32px] border border-amber-200/30 bg-gradient-to-br from-neutral-950 via-slate-950 to-stone-950 px-7 py-9 text-center text-white shadow-[0_32px_100px_rgba(0,0,0,0.6)] sm:min-h-[500px] sm:px-10"
            >
              <div
                aria-hidden="true"
                className="new-year-firework new-year-firework-one absolute right-4 top-8"
              />
              <div
                aria-hidden="true"
                className="new-year-firework new-year-firework-three absolute bottom-8 left-4"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-[24px] border border-amber-100/20"
              />
              <div className="relative z-10 flex w-full items-center justify-between text-amber-100/75">
                <span className="text-[10px] font-medium uppercase tracking-[0.28em]">
                  A little something for you
                </span>
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="relative z-10">
                <p className="font-mono text-xs uppercase tracking-[0.45em] text-amber-200/75">
                  The year of
                </p>
                <DialogTitle className="mt-2 bg-gradient-to-b from-amber-100 via-amber-300 to-yellow-700 bg-clip-text text-8xl font-bold tracking-[-0.1em] text-transparent sm:text-9xl">
                  {displayedYear}
                </DialogTitle>
                <p className="mx-auto mt-4 max-w-xs text-sm leading-6 text-white/70">
                  A new chapter is waiting to be written. Let&apos;s make it
                  unforgettable.
                </p>
              </div>
              <div className="relative z-10 w-full">
                <Button
                  type="button"
                  onClick={() => setCardOpened(true)}
                  className="w-full bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-500 text-neutral-950 hover:from-amber-100 hover:to-amber-400"
                >
                  Open your card <ArrowUpRight className="h-4 w-4" />
                </Button>
                <p className="mt-4 text-xs text-white/50">
                  A small wish, with a whole lot of heart
                </p>
              </div>
            </motion.section>
          ) : (
            <motion.section
              key="inside"
              initial={{
                opacity: 0,
                rotateY: shouldReduceMotion ? 0 : 14,
                y: shouldReduceMotion ? 0 : 16,
              }}
              animate={{ opacity: 1, rotateY: 0, y: 0 }}
              exit={{ opacity: 0, rotateY: shouldReduceMotion ? 0 : -12 }}
              transition={cardTransition}
              className="relative isolate overflow-hidden rounded-[32px] border border-amber-300/70 bg-gradient-to-br from-[#fffdf8] via-[#faf7ef] to-[#f0eadc] p-5 text-slate-900 shadow-[0_32px_100px_rgba(0,0,0,0.45)] sm:p-7"
            >
              <div className="relative">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-900">
                    Your New Year card
                  </p>
                  <Sparkles className="h-5 w-5 text-amber-600" />
                </div>
                <svg
                  ref={cardRef}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 600 780"
                  role="img"
                  aria-label={`Happy New Year ${displayedYear} card for ${recipient}`}
                  className="mx-auto mt-4 block h-[clamp(16rem,48dvh,27rem)] w-auto max-w-full rounded-[24px] shadow-[0_18px_48px_rgba(3,30,24,0.24)]"
                >
                  <title>
                    Happy New Year {displayedYear}, {recipient}
                  </title>
                  <defs>
                    <linearGradient
                      id="new-year-card-background"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="1"
                    >
                      <stop stopColor={design.background} />
                      <stop offset="1" stopColor={design.background} />
                    </linearGradient>
                    <linearGradient
                      id="new-year-card-gold"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop stopColor={design.text} />
                      <stop offset="0.48" stopColor={design.accent} />
                      <stop offset="1" stopColor={design.accent} />
                    </linearGradient>
                    <radialGradient id="new-year-card-glow">
                      <stop stopColor={design.accent} stopOpacity="0.3" />
                      <stop
                        offset="1"
                        stopColor={design.accent}
                        stopOpacity="0"
                      />
                    </radialGradient>
                  </defs>
                  <rect
                    width="600"
                    height="780"
                    rx="34"
                    fill="url(#new-year-card-background)"
                  />
                  <circle
                    cx="110"
                    cy="145"
                    r="180"
                    fill="url(#new-year-card-glow)"
                  />
                  <circle
                    cx="510"
                    cy="300"
                    r="220"
                    fill="url(#new-year-card-glow)"
                  />
                  {design.ring && (
                    <>
                      <circle
                        cx="300"
                        cy="355"
                        r="145"
                        fill="none"
                        stroke={design.accent}
                        strokeOpacity="0.16"
                        strokeWidth="28"
                      />
                      <circle
                        cx="300"
                        cy="355"
                        r="126"
                        fill="none"
                        stroke={design.accent}
                        strokeOpacity="0.42"
                      />
                    </>
                  )}
                  {design.frame && (
                    <>
                      <rect
                        x="18"
                        y="18"
                        width="564"
                        height="744"
                        rx="25"
                        fill="none"
                        stroke={design.accent}
                        strokeOpacity="0.46"
                      />
                      <rect
                        x="28"
                        y="28"
                        width="544"
                        height="724"
                        rx="19"
                        fill="none"
                        stroke={design.text}
                        strokeOpacity="0.12"
                      />
                    </>
                  )}
                  {design.fireworks &&
                    [
                      { x: 104, y: 172 },
                      { x: 496, y: 182 },
                    ].map((burst) => (
                      <g
                        key={`${burst.x}-${burst.y}`}
                        transform={`translate(${burst.x} ${burst.y})`}
                        stroke={design.accent}
                        strokeOpacity="0.78"
                        strokeWidth="1.5"
                      >
                        {Array.from({ length: 16 }, (_, index) => (
                          <line
                            key={index}
                            x1="0"
                            y1="-13"
                            x2="0"
                            y2={index % 2 === 0 ? "-39" : "-31"}
                            transform={`rotate(${index * 22.5})`}
                          />
                        ))}
                        <circle r="4" fill={design.text} stroke="none" />
                      </g>
                    ))}
                  {design.sparkles &&
                    [
                      [74, 286],
                      [527, 295],
                      [104, 590],
                      [500, 574],
                      [300, 102],
                      [300, 680],
                    ].map(([x, y], index) => (
                      <path
                        key={index}
                        d={`M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2} Z`}
                        fill={design.accent}
                        opacity={index % 2 === 0 ? "0.9" : "0.58"}
                      />
                    ))}
                  <text
                    x="300"
                    y="258"
                    textAnchor="middle"
                    fill={design.accent}
                    fontFamily={cardFonts[design.font]}
                    fontSize={intro.length > 24 ? "13" : "17"}
                    fontWeight="600"
                    letterSpacing="6"
                  >
                    {intro}
                  </text>
                  <text
                    className="new-year-card-year"
                    x="300"
                    y="390"
                    textAnchor="middle"
                    fill="url(#new-year-card-gold)"
                    fontFamily={cardFonts[design.font]}
                    fontSize="116"
                    fontWeight="700"
                    letterSpacing="-7"
                  >
                    {displayedYear}
                  </text>
                  {design.ring && (
                    <path
                      d="M125 426 H475"
                      stroke={design.accent}
                      strokeOpacity="0.6"
                    />
                  )}
                  <text
                    x="300"
                    y="472"
                    textAnchor="middle"
                    fill={design.text}
                    fontFamily={cardFonts[design.font]}
                    fontSize={greeting.length > 18 ? "17" : "21"}
                    fontWeight="700"
                    letterSpacing="5"
                  >
                    {greeting}
                  </text>
                  <text
                    x="300"
                    y="526"
                    textAnchor="middle"
                    fill={design.accent}
                    fontFamily={cardFonts[design.font]}
                    fontSize={recipient.length > 22 ? "20" : "24"}
                    fontStyle="italic"
                  >
                    For {recipient}
                  </text>
                  <text
                    x="300"
                    y="616"
                    textAnchor="middle"
                    fill={design.text}
                    fontFamily={cardFonts[design.font]}
                    fontSize="17"
                  >
                    <tspan x="300" dy="0">
                      {wish[0]}
                    </tspan>
                    <tspan x="300" dy="31">
                      {wish[1]}
                    </tspan>
                  </text>
                  <text
                    x="300"
                    y="712"
                    textAnchor="middle"
                    fill={design.accent}
                    fontFamily={cardFonts[design.font]}
                    fontSize="13"
                    fontWeight="600"
                    letterSpacing="4"
                  >
                    <tspan x="300" dy="0">
                      {closing}
                    </tspan>
                    <tspan
                      x="300"
                      dy="24"
                      fontSize={signature.length > 36 ? "8" : "11"}
                      letterSpacing="1"
                    >
                      {signature}
                    </tspan>
                  </text>
                </svg>

                <div className="mt-5 space-y-5 rounded-2xl border border-amber-900/10 bg-white/55 p-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Card text
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Year
                        <Input
                          type="number"
                          min="2000"
                          max="9999"
                          step="1"
                          value={displayedYear}
                          onChange={(event) => {
                            const nextYear = Number(event.target.value);
                            if (
                              Number.isInteger(nextYear) &&
                              nextYear >= 2000 &&
                              nextYear <= 9999
                            ) {
                              setYear(nextYear);
                            }
                          }}
                          className="h-10 border-amber-900/20 bg-white text-slate-900"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Recipient
                        <Input
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          maxLength={32}
                          placeholder="Someone special"
                          className="h-10 border-amber-900/20 bg-white text-slate-900 placeholder:text-slate-500"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Small heading
                        <Input
                          value={intro}
                          onChange={(event) => setIntro(event.target.value)}
                          maxLength={32}
                          className="h-10 border-amber-900/20 bg-white text-slate-900"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Main greeting
                        <Input
                          value={greeting}
                          onChange={(event) => setGreeting(event.target.value)}
                          maxLength={24}
                          className="h-10 border-amber-900/20 bg-white text-slate-900"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Wish (line 1)
                        <Input
                          value={wish[0]}
                          onChange={(event) =>
                            setWish([event.target.value, wish[1]])
                          }
                          maxLength={44}
                          className="h-10 border-amber-900/20 bg-white text-slate-900"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Wish (line 2)
                        <Input
                          value={wish[1]}
                          onChange={(event) =>
                            setWish([wish[0], event.target.value])
                          }
                          maxLength={44}
                          className="h-10 border-amber-900/20 bg-white text-slate-900"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Sign-off
                        <Input
                          value={closing}
                          onChange={(event) => setClosing(event.target.value)}
                          maxLength={28}
                          className="h-10 border-amber-900/20 bg-white text-slate-900"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        Website / signature
                        <Input
                          value={signature}
                          onChange={(event) => setSignature(event.target.value)}
                          disabled={
                            signature === "https://thinethwic.netlify.app/"
                          }
                          maxLength={48}
                          className="h-10 border-amber-900/20 bg-white text-slate-900"
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Colors and style
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(
                        Object.keys(cardThemes) as Array<
                          keyof typeof cardThemes
                        >
                      ).map((theme) => (
                        <button
                          key={theme}
                          type="button"
                          onClick={() => applyCardTheme(theme)}
                          aria-pressed={
                            design.background ===
                              cardThemes[theme].background &&
                            design.accent === cardThemes[theme].accent
                          }
                          className="flex items-center gap-2 rounded-full border border-amber-900/15 bg-white px-3 py-1.5 text-xs font-semibold capitalize text-slate-700 hover:border-amber-700"
                        >
                          <span
                            aria-hidden="true"
                            className="h-4 w-4 rounded-full border border-black/10"
                            style={{
                              backgroundColor: cardThemes[theme].accent,
                            }}
                          />
                          {theme}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(
                        [
                          ["Background", "background"],
                          ["Accent", "accent"],
                          ["Text", "text"],
                        ] as const
                      ).map(([label, key]) => (
                        <label
                          key={key}
                          className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-slate-600"
                        >
                          {label}
                          <Input
                            type="color"
                            value={design[key]}
                            onChange={(event) =>
                              updateDesign(key, event.target.value)
                            }
                            aria-label={`${label} color`}
                            className="h-10 cursor-pointer border-amber-900/20 bg-white p-1"
                          />
                        </label>
                      ))}
                    </div>
                    <label className="mt-3 block space-y-1 text-xs font-semibold text-slate-600">
                      Font style
                      <select
                        value={design.font}
                        onChange={(event) => {
                          if (isCardFont(event.target.value)) {
                            updateDesign("font", event.target.value);
                          }
                        }}
                        className="h-10 w-full rounded-2xl border border-amber-900/20 bg-white px-3 text-sm text-slate-900"
                      >
                        <option value="classic">Classic serif</option>
                        <option value="modern">Modern sans-serif</option>
                        <option value="elegant">Elegant serif</option>
                        <option value="playful">Playful sans-serif</option>
                      </select>
                    </label>
                  </div>

                  <fieldset>
                    <legend className="text-sm font-bold text-slate-900">
                      Decorations
                    </legend>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs font-medium text-slate-700 sm:grid-cols-4">
                      {(
                        [
                          ["Border", "frame"],
                          ["Center rings", "ring"],
                          ["Fireworks", "fireworks"],
                          ["Sparkles", "sparkles"],
                        ] as const
                      ).map(([label, key]) => (
                        <label
                          key={key}
                          className="flex items-center gap-2 rounded-xl bg-white/75 px-3 py-2"
                        >
                          <input
                            type="checkbox"
                            checked={design[key]}
                            onChange={(event) =>
                              updateDesign(key, event.target.checked)
                            }
                            className="accent-amber-700"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setName("");
                      setYear(2027);
                      setWishIndex(0);
                      setWish(wishes[0]);
                      setIntro("A NEW CHAPTER BEGINS");
                      setGreeting("HAPPY NEW YEAR");
                      setClosing("WITH WARM WISHES");
                      setSignature("https://thinethwic.netlify.app/");
                      setDesign(initialCardDesign);
                    }}
                    className="w-full border-amber-900/20 bg-white/80 text-slate-800 hover:bg-white"
                  >
                    Reset all customizations
                  </Button>
                </div>

                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const nextWish = (wishIndex + 1) % wishes.length;
                      setWishIndex(nextWish);
                      setWish(wishes[nextWish]);
                    }}
                    className="flex-1 border-amber-900/20 bg-white/70 text-slate-800 hover:bg-white"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Change wish
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setCardOpened(false)}
                    aria-label="Return to the front of the card"
                    className="border-amber-900/20 bg-white/70 text-slate-800 hover:bg-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <Button
                    type="button"
                    onClick={() => exportCard(true)}
                    className="flex-1 bg-gradient-to-r from-neutral-900 to-stone-800 text-amber-100 hover:from-neutral-800 hover:to-stone-700"
                  >
                    Share card <Share2 className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => exportCard(false)}
                    className="flex-1 border-amber-900/20 bg-white/70 text-slate-800 hover:bg-white"
                  >
                    Download card <Download className="h-4 w-4" />
                  </Button>
                </div>
                {cardStatus && (
                  <p aria-live="polite" className="mt-2 text-sm text-amber-900">
                    {cardStatus}
                  </p>
                )}
                {cardError && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    {cardError}
                  </p>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

export default NewYearGreeting;
