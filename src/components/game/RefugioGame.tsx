import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from "react";
import { Settings, Calendar, Sun, Moon, Sparkles, Hand, ArrowBigUp, Heart, Pencil, X, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import bg from "@/assets/refugio_balanco_livre.png.asset.json";
import originalBg from "@/assets/refugio_cenario.png.asset.json";
import houseBg from "@/assets/casa_interior.png.asset.json";
import greenhouseBg from "@/assets/estufa_interior.png.asset.json";
import swingSheet from "@/assets/menina_balanco.png.asset.json";
import { swingFrame, swingOffset } from "./swing";
import sitSheet from "@/assets/menina_sentando.png.asset.json";
import { benchFrame, benchPosition } from "./bench";
import { DEFAULT_OUTFIT, PIECES, swatch, type Outfit } from "./outfit";
import { useOutfitSheets } from "./useOutfitSheets";
import flowerSheet from "@/assets/flores_crescimento.png.asset.json";
import { FLOWERS, STAGES, daysLeft, growth, inFlowerBed, nearestFreePlot, nearestPlantedPlot, PLOTS, sizeFor, stageFor } from "./flowers";
import catSheet from "@/assets/gato_animacoes.png.asset.json";
import AnimatedSprite from "./AnimatedSprite";
import Mailbox from "./Mailbox";
import StartScreen from "./StartScreen";
import { canPet, catFrame, directionFor, followCat, girlFrame, PET_DURATION, TURN_DURATION, type Direction } from "./animation";
import { BENCH_EXIT, BENCH_SEAT, GARDEN, HOUSE, HOUSE_ENTRY, nearBench, SPOTS, SWING, WALK_SPEED, nearHouse, nearHouseExit, GREENHOUSE, GREENHOUSE_ENTRY, nearGreenhouse, nearGreenhouseExit, isGreenhouseFree, nearMailbox, nearSwing, advanceClock, formatClock, inRect, isFree, isIndoorFree } from "./world";

type Tool = "regador" | "pa" | "arvore" | "flor" | "movel" | "mais";
const TOOLS: { id: Tool; icon: string; label: string }[] = [
  { id: "regador", icon: "🚿", label: "Regador" },
  { id: "pa", icon: "🪏", label: "Pá" },
  { id: "arvore", icon: "🌳", label: "Árvore" },
  { id: "flor", icon: "🌸", label: "Flor" },
  { id: "movel", icon: "🪑", label: "Móveis" },
  { id: "mais", icon: "•••", label: "Mais" },
];
type Placed = { id: number; x: number; y: number; icon: string; size: number };
type Panel = null | "inventario" | "personalizar" | "jardim" | "config" | "mais" | "correio" | "flores";
type Planted = { plot: number; flower: number; at: number };

/** Holds what survives a new world: the character name. A new world remounts the game from scratch. */
export default function RefugioGame() {
  const [world, setWorld] = useState({ id: 0, name: "" });
  return <Game key={world.id} name={world.name} startAtMenu={world.id === 0} onCreate={(name) => setWorld((w) => ({ id: w.id + 1, name }))} />;
}

function Game({ name, startAtMenu, onCreate }: { name: string; startAtMenu: boolean; onCreate: (name: string) => void }) {
  const [menu, setMenu] = useState(startAtMenu);
  const menuOpen = useRef(false);
  menuOpen.current = menu;
  const pos = useRef({ x: 49, y: 62 });
  const cat = useRef({ x: 59, y: 62.5 });
  const scene = useRef<"garden" | "house" | "greenhouse">("garden");
  const swingAt = useRef<number | null>(null);
  const benchAt = useRef<number | null>(null);
  const benchFrom = useRef({ x: 0, y: 0 });
  const motion = useRef({ direction: "down" as Direction, elapsed: 0, turnAt: -1000, petAt: -10000, catRest: 0, catMoving: false, catFlip: false });
  const keys = useRef(new Set<string>());
  const joy = useRef({ x: 0, y: 0 });
  const [, force] = useState(0);
  const [facing, setFacing] = useState(1);
  const [walking, setWalking] = useState(false);
  const [jump, setJump] = useState(false);
  const [tool, setTool] = useState<Tool>("regador");
  const [clock, setClock] = useState({ min: 980, day: 4, date: 24 });
  const [xp, setXp] = useState(62);
  const [level, setLevel] = useState(1);
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [now, setNow] = useState(0);
  const [flower, setFlower] = useState(0);
  const [planted, setPlanted] = useState<Planted[]>([]);
  const [fx, setFx] = useState<{ id: number; x: number; y: number; t: string }[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const mailboxOpen = useRef(false);
  mailboxOpen.current = panel === "correio";
  const [magic, setMagic] = useState(false);
  const [outfit, setOutfit] = useState<Outfit>(DEFAULT_OUTFIT);
  const sheets = useOutfitSheets(outfit);
  const [inv, setInv] = useState({ flores: 8, mudas: 3, moveis: 2, agua: 10 });
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const idRef = useRef(1);

  const say = useCallback((t: string) => {
    setToast(t);
    window.clearTimeout((say as unknown as { h?: number }).h);
    (say as unknown as { h?: number }).h = window.setTimeout(() => setToast(null), 2600);
  }, []);
  const gain = useCallback((n: number) => {
    setXp((v) => {
      const nv = v + n;
      if (nv >= 100) {
        setLevel((l) => l + 1);
        say("✨ Subiu de nível! ✨");
        return nv - 100;
      }
      return nv;
    });
  }, [say]);
  const pop = (x: number, y: number, t: string) => {
    const id = idRef.current++;
    setFx((f) => [...f, { id, x, y, t }]);
    window.setTimeout(() => setFx((f) => f.filter((e) => e.id !== id)), 1100);
  };

  // game loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const m = motion.current;
      m.elapsed += dt * 1000;
      const petting = m.elapsed - m.petAt < PET_DURATION;
      const k = keys.current;
      let dx = joy.current.x + (k.has("arrowright") || k.has("d") ? 1 : 0) - (k.has("arrowleft") || k.has("a") ? 1 : 0);
      let dy = joy.current.y + (k.has("arrowdown") || k.has("s") ? 1 : 0) - (k.has("arrowup") || k.has("w") ? 1 : 0);
      const len = Math.hypot(dx, dy);
      if (petting) { dx = 0; dy = 0; }
      if (len > 1) { dx /= len; dy /= len; }
      const p = pos.current;
      const oldX = p.x, oldY = p.y;
      const sp = WALK_SPEED * dt;
      if (len > 0.1 && !petting && swingAt.current === null && benchAt.current === null && !mailboxOpen.current) {
        const nextDirection = directionFor(dx, dy);
        if (nextDirection !== m.direction) { m.direction = nextDirection; m.turnAt = m.elapsed; }
        const nx = p.x + dx * sp, ny = p.y + dy * sp * 1.6;
        if (m.elapsed - m.turnAt >= TURN_DURATION) {
          const free = scene.current === "house" ? isIndoorFree : scene.current === "greenhouse" ? isGreenhouseFree : isFree;
          if (free(nx, p.y)) p.x = nx;
          if (free(p.x, ny)) p.y = ny;
        }
        if (Math.abs(dx) > 0.15) setFacing(dx > 0 ? 1 : -1);
      }
      setWalking(Math.hypot(p.x - oldX, p.y - oldY) > 0.001);
      const c = cat.current;
      const nextCat = followCat(c, p, dt, petting || swingAt.current !== null);
      if ((scene.current === "house" && !isIndoorFree(nextCat.x, nextCat.y)) || (scene.current === "greenhouse" && !isGreenhouseFree(nextCat.x, nextCat.y))) {
        nextCat.x = c.x; nextCat.y = c.y; nextCat.moving = false;
      }
      m.catMoving = nextCat.moving;
      m.catRest = nextCat.moving ? 0 : m.catRest + dt * 1000;
      if (Math.abs(nextCat.x - c.x) > 0.001) m.catFlip = nextCat.x < c.x;
      c.x = nextCat.x; c.y = nextCat.y;
      force((n) => n + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const down = (e: KeyboardEvent) => {
      if (menuOpen.current) return;
      const key = e.key.toLowerCase();
      if (key.startsWith("arrow") || key === " ") e.preventDefault();
      if (key === "e" || key === "enter") { if (!e.repeat) act(); }
      else if (key === " ") doJump();
      else if (/^[1-6]$/.test(key)) { const t = TOOLS[Number(key) - 1]; if (t) pickTool(t.id); }
      else keys.current.add(key);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const blur = () => { keys.current.clear(); joy.current = { x: 0, y: 0 }; setKnob({ x: 0, y: 0 }); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => { if (menuOpen.current) return; setClock((c) => advanceClock(c, 1)); setNow((n) => n + 1); }, 1000);
    return () => window.clearInterval(t);
  }, []);

  // Load the pose sheets up front so the first sit or swing starts on its own frames.
  useEffect(() => { for (const url of [sitSheet.url, swingSheet.url, flowerSheet.url]) new Image().src = url; }, []);

  // The flower button opens the chooser first; the tool is armed once a flower is confirmed.
  function pickTool(id: Tool) { if (id === "flor") setPanel("flores"); else if (id === "mais") setPanel("mais"); else setTool(id); }

  const actRef = useRef<() => void>(() => {});
  function act() { actRef.current(); }
  function doJump() { if (swingAt.current !== null || benchAt.current !== null) return; setJump(true); window.setTimeout(() => setJump(false), 380); }

  actRef.current = () => {
    if (mailboxOpen.current) return;
    const p = pos.current, c = cat.current;
    const m = motion.current;
    if (swingAt.current !== null) {
      swingAt.current = null;
      p.x = 77; p.y = 40;
      keys.current.clear(); endJoy();
      say("Você desceu do balanço 🌿"); return;
    }
    if (benchAt.current !== null) {
      benchAt.current = null;
      p.x = BENCH_EXIT.x; p.y = BENCH_EXIT.y;
      m.direction = "down"; m.turnAt = -1000;
      keys.current.clear(); endJoy();
      say("Você se levantou do banco 🌿"); return;
    }
    if (m.elapsed - m.petAt < PET_DURATION) return;
    const changeScene = (to: "garden" | "house" | "greenhouse") => {
      const from = scene.current;
      scene.current = to;
      const at = to === "house" ? HOUSE_ENTRY : to === "greenhouse" ? GREENHOUSE_ENTRY : from === "greenhouse" ? { x: GREENHOUSE.x, y: GREENHOUSE.y + 5 } : { x: HOUSE.x, y: HOUSE.y + 5 };
      p.x = at.x; p.y = at.y;
      c.x = p.x + (to === "garden" ? 8 : 9); c.y = p.y;
      m.direction = "down"; m.turnAt = -1000; m.petAt = -10000;
      keys.current.clear(); endJoy(); setWalking(false); setJump(false); setFx([]);
      say(to === "house" ? "Bem-vinda à sua casinha 💜" : to === "greenhouse" ? "Bem-vinda à estufa florida 🌸" : "De volta ao jardim 🌿");
    };
    if (scene.current === "garden" && nearHouse(p.x, p.y)) {
      changeScene("house"); return;
    }
    if (scene.current === "garden" && nearGreenhouse(p.x, p.y)) {
      changeScene("greenhouse"); return;
    }
    if (scene.current === "greenhouse" && nearGreenhouseExit(p.x, p.y)) {
      changeScene("garden"); return;
    }
    if (scene.current === "house" && nearHouseExit(p.x, p.y)) {
      changeScene("garden"); return;
    }
    if (scene.current === "garden" && nearSwing(p.x, p.y)) {
      swingAt.current = m.elapsed;
      keys.current.clear(); endJoy(); setWalking(false);
      say("Wiii! Use a mão de novo para descer 🌳"); return;
    }
    if (scene.current === "garden" && nearBench(p.x, p.y)) {
      benchAt.current = m.elapsed;
      benchFrom.current = { x: p.x, y: p.y };
      keys.current.clear(); endJoy(); setWalking(false); setJump(false);
      say("Que paz… Use a mão de novo para levantar ☁️"); gain(2); return;
    }
    if (scene.current === "garden" && nearMailbox(p.x, p.y)) {
      keys.current.clear(); endJoy(); setWalking(false);
      setPanel("correio"); return;
    }
    const taken = planted.map((f) => f.plot);
    if (scene.current === "garden" && tool === "flor" && inFlowerBed(p.x, p.y)) {
      const plot = nearestFreePlot(p.x, p.y, taken);
      if (plot === null) { say("Aqui já tem flor plantada. Procure um cantinho vazio 🌱"); return; }
      if (inv.flores <= 0) { say("Acabaram as flores! Veja o Inventário 🎒"); return; }
      setInv((v) => ({ ...v, flores: v.flores - 1 }));
      setPlanted((l) => [...l, { plot, flower, at: now }]);
      const spot = PLOTS[plot];
      if (spot) pop(spot.x, spot.y - 4, "🌱");
      say(`${FLOWERS[flower] ?? "Flor"} plantada! Ela floresce em uns 10 dias 🌱`); gain(6); return;
    }
    if (scene.current === "garden" && tool === "pa") {
      const plot = nearestPlantedPlot(p.x, p.y, taken);
      if (plot !== null) {
        setPlanted((l) => l.filter((f) => f.plot !== plot));
        const spot = PLOTS[plot];
        if (spot) pop(spot.x, spot.y - 4, "🟫");
        say("Você tirou a flor do canteiro 🪏"); return;
      }
    }
    if (canPet(p, c)) {
      m.petAt = m.elapsed;
      m.direction = c.x < p.x ? "left" : "right";
      setFacing(c.x < p.x ? -1 : 1);
      m.catFlip = c.x > p.x;
      pop(c.x, c.y - 9, "💕"); say("Você fez carinho no gatinho! Miau~ 🐱"); gain(4); return;
    }
    if (scene.current === "greenhouse") {
      say("As flores da estufa estão lindas 🌸 Para sair, vá até a entrada de baixo."); return;
    }
    if (scene.current === "house") {
      say("Seu cantinho de paz 💜 Para sair, vá até a porta de baixo."); return;
    }
    const spot = SPOTS.find((s) => Math.hypot(p.x - s.x, (p.y - s.y) / 1.6) < 7);
    if (spot && tool !== "flor" && tool !== "arvore" && tool !== "movel") { say(spot.text); gain(2); return; }
    const garden = inRect(p.x, p.y, GARDEN);
    const place = (icon: string, size: number, key: keyof typeof inv, msg: string, x = p.x + facing * 3.5) => {
      if (inv[key] <= 0) { say("Acabou! Veja o Inventário 🎒"); return; }
      setInv((v) => ({ ...v, [key]: v[key] - 1 }));
      setPlaced((l) => [...l, { id: idRef.current++, x, y: p.y + 0.5, icon, size }]);
      say(msg); gain(6);
    };
    switch (tool) {
      case "regador":
        if (inv.agua <= 0) { say("O regador está vazio. Encha no lago! 💧"); return; }
        if (p.x > 66 && p.y < 64 && p.x < 92) { setInv((v) => ({ ...v, agua: 10 })); say("Regador cheio! 💧"); return; }
        setInv((v) => ({ ...v, agua: v.agua - 1 }));
        pop(p.x + facing * 4, p.y - 6, "💧"); say(garden ? "As plantinhas agradecem! 🌱" : "Você regou a grama ✨"); gain(garden ? 5 : 1); break;
      case "pa": {
        const near = placed.reduce<Placed | null>((b, it) => { const d = Math.hypot(it.x - p.x, (it.y - p.y) / 1.6); return d < 6 && (!b || d < Math.hypot(b.x - p.x, (b.y - p.y) / 1.6)) ? it : b; }, null);
        if (near) { setPlaced((l) => l.filter((i) => i.id !== near.id)); pop(near.x, near.y - 4, "🟫"); say("Você cavou e recolheu 🪏"); }
        else { pop(p.x + facing * 3, p.y - 2, "🟫"); say("Nada para cavar aqui…"); }
        break; }
      case "arvore": place("🌳", 6, "mudas", "Uma árvore nova! 🌳"); break;
      case "flor": say("Plante as flores na hortinha em frente à estufa 🌸"); break;
      case "movel": place("🪑", 3.2, "moveis", "Móvel colocado 🪑"); break;
      case "mais": setPanel("mais"); break;
    }
  };

  const growTimer = useRef(0);
  useEffect(() => {
    growTimer.current = window.setInterval(() => setPlaced((l) => l.map((i) => (i.icon === "🌱" && Math.random() < 0.25 ? { ...i, icon: ["🌷", "🌻", "🥕", "🌸"][Math.floor(Math.random() * 4)] ?? "🌷", size: 2.6 } : i))), 4000);
    return () => window.clearInterval(growTimer.current);
  }, []);

  // joystick
  const joyBase = useRef<HTMLDivElement>(null);
  const onJoy = (e: RPE<HTMLDivElement>) => {
    const r = joyBase.current?.getBoundingClientRect();
    if (!r) return;
    const R = r.width / 2;
    let x = (e.clientX - r.left - R) / (R * 0.6), y = (e.clientY - r.top - R) / (R * 0.6);
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    joy.current = { x, y };
    setKnob({ x: x * 30, y: y * 30 });
  };
  const endJoy = () => { joy.current = { x: 0, y: 0 }; setKnob({ x: 0, y: 0 }); };

  const { time, date } = formatClock(clock);
  const hour = clock.min / 60;
  const night = hour >= 19 || hour < 6;
  const dusk = Math.max(0, Math.min(1, hour < 12 ? (6 - hour) / 2 + (hour < 4 ? 1 : 0) : (hour - 16) / 4));
  const p = pos.current, c = cat.current;
  const m = motion.current;
  const petElapsed = m.elapsed - m.petAt < PET_DURATION ? m.elapsed - m.petAt : null;
  const turnElapsed = m.elapsed - m.turnAt < TURN_DURATION ? m.elapsed - m.turnAt : null;
  const girlFlip = m.direction === "left";
  const swinging = swingAt.current !== null;
  const swingElapsed = swinging ? m.elapsed - (swingAt.current ?? m.elapsed) : 0;
  const offset = swingOffset(swingElapsed);
  const sitting = benchAt.current !== null;
  const sitElapsed = sitting ? m.elapsed - (benchAt.current ?? m.elapsed) : 0;
  const seat = benchPosition(sitElapsed, benchFrom.current);
  const inGreenhouse = scene.current === "greenhouse";
  const indoors = scene.current === "house" || inGreenhouse;
  const greenhouseReady = inGreenhouse ? nearGreenhouseExit(p.x, p.y) : !indoors && nearGreenhouse(p.x, p.y);
  const houseReady = scene.current === "house" ? nearHouseExit(p.x, p.y) : !indoors && nearHouse(p.x, p.y);
  const swingReady = !indoors && nearSwing(p.x, p.y);
  const mailboxReady = !indoors && nearMailbox(p.x, p.y);
  const benchReady = !indoors && nearBench(p.x, p.y);
  const plantSpot = !indoors && !sitting && !swinging && tool === "flor" && inFlowerBed(p.x, p.y) ? nearestFreePlot(p.x, p.y, planted.map((f) => f.plot)) : null;
  const plantAt = plantSpot === null ? undefined : PLOTS[plantSpot];
  const handReady = plantSpot !== null || swinging || sitting || benchReady || swingReady || mailboxReady || houseReady || greenhouseReady;
  const entities = [
    ...(indoors ? [] : placed).map((i) => ({ key: `p${i.id}`, y: i.y, node: <span className="absolute -translate-x-1/2 -translate-y-full select-none" style={{ left: `${i.x}%`, top: `${i.y}%`, fontSize: `${i.size}cqw`, lineHeight: 1 }}>{i.icon}</span> })),
    ...(indoors ? [] : planted).flatMap((f) => {
      const spot = PLOTS[f.plot];
      if (!spot) return [];
      const g = growth(f.at, now), stage = stageFor(g), size = 4.6 * sizeFor(g);
      return [{ key: `f${f.plot}`, y: spot.y, node: <AnimatedSprite url={flowerSheet.url} frame={f.flower * 4 + stage} rows={FLOWERS.length} label={`${FLOWERS[f.flower] ?? "Flor"}: ${STAGES[stage] ?? ""}${stage < 3 ? `, faltam ${daysLeft(g)} dias` : ""}`} x={spot.x} y={spot.y} width={size} height={size} /> }];
    }),
    { key: "cat", y: c.y, node: <AnimatedSprite url={catSheet.url} frame={catFrame(m.catMoving, m.elapsed, m.catRest, petElapsed)} rows={3} label={petElapsed !== null ? "Gatinho recebendo carinho" : m.catMoving ? "Gatinho andando" : "Gatinho descansando"} x={c.x} y={c.y} width={5.8} height={5.8} flip={m.catFlip} /> },
    { key: "girl", y: swinging ? SWING.y : sitting ? BENCH_SEAT.y : p.y, node: sitting ? <AnimatedSprite key="sit" url={sheets.sit} frame={benchFrame(sitElapsed)} rows={2} label="Personagem sentada no banco" x={seat.x} y={seat.y} width={9.5} height={9.5} /> : swinging ? <AnimatedSprite key="swing" url={sheets.swing} frame={swingFrame(swingElapsed)} rows={2} label="Personagem no balanço" x={SWING.x + offset.x} y={SWING.y + 1 + offset.y} width={9.5} height={9.5} /> : <AnimatedSprite key="walk" url={sheets.walk} frame={girlFrame(m.direction, walking, m.elapsed, turnElapsed, petElapsed)} rows={4} label={petElapsed !== null ? "Personagem fazendo carinho" : "Personagem"} x={petElapsed !== null ? c.x + (c.x < p.x ? 4 : -4) : p.x} y={petElapsed !== null ? c.y : p.y} width={9.5} height={9.5} flip={girlFlip} lift={jump ? 2.5 : 0} /> },
  ].sort((a, b) => a.y - b.y);

  return (
    <div className="flex h-dvh w-full items-center justify-center overflow-hidden bg-game-letterbox">
      <div className="relative aspect-video w-full max-h-dvh overflow-hidden font-game" style={{ maxWidth: "calc(100dvh * 16 / 9)", containerType: "inline-size" }}>
        <img src={inGreenhouse ? greenhouseBg.url : indoors ? houseBg.url : swinging ? bg.url : originalBg.url} alt={inGreenhouse ? "Interior da estufa florida" : indoors ? "Interior da casinha aconchegante" : "Refúgio aconchegante ao entardecer"} width={1792} height={1008} className="pixelated absolute inset-0 h-full w-full" draggable={false} fetchPriority="high" />
        {inGreenhouse && <div className="pointer-events-none absolute left-1/2 top-[2%] -translate-x-1/2 rounded-full border-[0.15cqw] border-ui-border bg-ui-panel/95 px-[1.4cqw] py-[0.5cqw] text-[1.4cqw] font-black text-ui-ink">🌸 Estufa florida</div>}
        {indoors && !inGreenhouse && <div className="pointer-events-none absolute left-1/2 top-[2%] -translate-x-1/2 rounded-full border-[0.15cqw] border-ui-border bg-ui-panel/95 px-[1.4cqw] py-[0.5cqw] text-[1.4cqw] font-black text-ui-ink">🏡 Minha casinha</div>}
        {swinging && <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 56.25" aria-hidden="true">
          {[74.8, 78.6].map((x) => <line key={x} x1={x} y1={13.2} x2={x + offset.x} y2={(33.5 + offset.y) * 0.5625} stroke="var(--swing-rope)" strokeWidth="0.32" />)}
        </svg>}
        {plantAt && <span aria-hidden="true" className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-[50%] border-[0.18cqw] border-dashed border-ui-cream" style={{ left: `${plantAt.x}%`, top: `${plantAt.y - 0.6}%`, width: "2.4cqw", height: "1.2cqw" }} />}
        <div className="absolute inset-0">{entities.map((e) => <div key={e.key}>{e.node}</div>)}</div>
        {fx.map((f) => <span key={f.id} className="animate-float-up pointer-events-none absolute -translate-x-1/2" style={{ left: `${f.x}%`, top: `${f.y}%`, fontSize: "2.4cqw" }}>{f.t}</span>)}
        {/* light */}
        <div className="pointer-events-none absolute inset-0 bg-dusk mix-blend-multiply transition-opacity duration-1000" style={{ opacity: indoors ? 0 : night ? 0.65 : dusk * 0.35 }} />
        {!indoors && magic && Array.from({ length: 22 }, (_, i) => <span key={i} className="animate-firefly pointer-events-none absolute rounded-full bg-firefly" style={{ left: `${(i * 37) % 95 + 2}%`, top: `${(i * 53) % 70 + 20}%`, width: "0.45cqw", height: "0.45cqw", animationDelay: `${(i % 7) * 0.4}s` }} />)}

        {/* perfil */}
        <div className="absolute left-[1.3%] top-[1.8%] flex items-center" style={{ height: "8.5cqw" }}>
          <div className="relative z-10 h-full overflow-hidden rounded-[1.3cqw] border-[0.25cqw] border-ui-border bg-ui-avatar" style={{ width: "8.5cqw" }}>
            <img src={sheets.avatar} alt="Avatar" className="pixelated h-full w-full object-cover object-top" />
          </div>
          <div className="-ml-[0.8cqw] flex h-[86%] flex-col justify-center rounded-r-[1.3cqw] bg-ui-panel pl-[1.8cqw] pr-[1.2cqw] shadow-ui" style={{ width: "16.5cqw" }}>
            <div className="flex items-center gap-[0.3cqw] font-extrabold text-ui-ink" style={{ fontSize: "1.45cqw" }}><span className="truncate">{name}</span> <Heart className="shrink-0 text-ui-purple" style={{ width: "1.3cqw", height: "1.3cqw" }} /><Pencil className="shrink-0 text-ui-purple" style={{ width: "1.2cqw", height: "1.2cqw" }} /></div>
            <div className="font-extrabold text-ui-ink" style={{ fontSize: "1.45cqw" }}>Nível {level}</div>
            <div className="mt-[0.4cqw] overflow-hidden rounded-full border-[0.12cqw] border-ui-border bg-ui-track" style={{ height: "1.1cqw" }}>
              <div className="h-full rounded-full bg-ui-pink transition-all" style={{ width: `${xp}%` }} />
            </div>
          </div>
        </div>

        {/* relógio */}
        <div className="absolute right-[7%] top-[2%] rounded-[1.2cqw] bg-ui-dark px-[1cqw] py-[0.6cqw] text-ui-cream" style={{ width: "11cqw" }}>
          <div className="flex items-center justify-between font-extrabold" style={{ fontSize: "2cqw" }}>
            {night ? <Moon className="fill-ui-sun text-ui-sun" style={{ width: "2.6cqw", height: "2.6cqw" }} /> : <Sun className="fill-ui-sun text-ui-sun" style={{ width: "2.8cqw", height: "2.8cqw" }} />}
            <span className="text-ui-sun">{time}</span>
          </div>
          <div className="mt-[0.3cqw] flex items-center justify-between font-bold" style={{ fontSize: "1.7cqw" }}>
            <span className="rounded-[0.4cqw] bg-ui-cream p-[0.2cqw]"><Calendar className="text-ui-purple" style={{ width: "1.8cqw", height: "1.8cqw" }} /></span>
            <span>{date}</span>
          </div>
        </div>
        <RoundBtn className="right-[1.4%] top-[2.2%]" size={5} label="Configurações" onClick={() => setPanel("config")}><Settings className="text-ui-purple" style={{ width: "3cqw", height: "3cqw" }} strokeWidth={2.5} /></RoundBtn>

        {/* menu lateral */}
        {([["inventario", "🎒", "Inventário", 22.5], ["personalizar", "👕", "Personalizar", 37.5], ["jardim", "🌿", "Jardim", 52.5]] as const).map(([id, icon, label, top]) => (
          <button key={id} onClick={() => setPanel(id)} className="absolute left-[1.3%] flex flex-col items-center justify-center rounded-[1.3cqw] border-[0.2cqw] border-ui-border bg-ui-panel shadow-ui transition-transform hover:scale-105 active:scale-95" style={{ top: `${top}%`, width: "6.6cqw", height: "7cqw" }}>
            <span style={{ fontSize: "3.3cqw", lineHeight: 1 }}>{icon}</span>
            <span className="mt-[0.2cqw] font-extrabold text-ui-ink" style={{ fontSize: "1cqw" }}>{label}</span>
          </button>
        ))}

        {/* joystick */}
        <div ref={joyBase} className="absolute bottom-[6%] left-[5%] touch-none rounded-full border-[0.2cqw] border-ui-cream/70 bg-ui-cream/30" style={{ width: "10.5cqw", height: "10.5cqw" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); onJoy(e); }} onPointerMove={(e) => { if (e.buttons) onJoy(e); }} onPointerUp={endJoy} onPointerCancel={endJoy}>
          <ChevronUp className="absolute left-1/2 top-[3%] -translate-x-1/2 text-ui-cream" style={{ width: "1.8cqw", height: "1.8cqw" }} />
          <ChevronDown className="absolute bottom-[3%] left-1/2 -translate-x-1/2 text-ui-cream" style={{ width: "1.8cqw", height: "1.8cqw" }} />
          <ChevronLeft className="absolute left-[3%] top-1/2 -translate-y-1/2 text-ui-cream" style={{ width: "1.8cqw", height: "1.8cqw" }} />
          <ChevronRight className="absolute right-[3%] top-1/2 -translate-y-1/2 text-ui-cream" style={{ width: "1.8cqw", height: "1.8cqw" }} />
          <div className="absolute left-1/2 top-1/2 rounded-full border-[0.15cqw] border-ui-cream bg-ui-cream/60 shadow-ui" style={{ width: "4.6cqw", height: "4.6cqw", transform: `translate(calc(-50% + ${knob.x}%), calc(-50% + ${knob.y}%))` }} />
        </div>

        {/* barra de ferramentas */}
        <div className="absolute bottom-[2.5%] left-1/2 flex -translate-x-[45%] gap-[0.5cqw] rounded-[1.2cqw] border-[0.2cqw] border-ui-border bg-ui-panel/95 p-[0.5cqw] shadow-ui">
          {TOOLS.map((t, i) => (
            <button key={t.id} aria-label={t.label} title={`${t.label} (${i + 1})`} onClick={() => pickTool(t.id)}
              className={`flex items-center justify-center rounded-[0.9cqw] transition-all ${tool === t.id ? "bg-ui-selected ring-[0.2cqw] ring-ui-sun" : "bg-ui-slot hover:bg-ui-selected/60"}`}
              style={{ width: "5.4cqw", height: "5cqw", fontSize: t.id === "mais" ? "1.6cqw" : "3cqw" }}>
              {t.id === "flor" && tool === "flor" ? <FlowerIcon flower={flower} size={4.2} /> : <span className={t.id === "mais" ? "font-black tracking-widest text-ui-muted" : ""}>{t.icon}</span>}
            </button>
          ))}
        </div>

        {/* ações */}
        <RoundBtn className="right-[2.5%] top-[65%]" size={5} label="Magia" onClick={() => { setMagic((m) => !m); say(magic ? "A magia se acalmou" : "✨ Vagalumes mágicos! ✨"); }}><Sparkles className="fill-ui-sun/60 text-ui-purple" style={{ width: "3cqw", height: "3cqw" }} /></RoundBtn>
        <RoundBtn className="bottom-[7%] right-[11.5%]" size={6.5} label={plantSpot !== null ? "Plantar flor (E)" : swinging ? "Descer do balanço (E)" : sitting ? "Levantar do banco (E)" : benchReady ? "Sentar no banco (E)" : greenhouseReady ? inGreenhouse ? "Sair da estufa (E)" : "Entrar na estufa (E)" : houseReady ? indoors ? "Sair da casa (E)" : "Entrar na casa (E)" : swingReady ? "Usar balanço (E)" : mailboxReady ? "Abrir caixa de correio (E)" : "Interagir (E)"} onClick={act}><Hand className={handReady ? "fill-ui-sun text-ui-sun" : "fill-ui-purple/80 text-ui-purple"} style={{ width: "3.6cqw", height: "3.6cqw" }} /></RoundBtn>
        <RoundBtn className="bottom-[8%] right-[1.8%]" size={7.5} label="Pular (Espaço)" onClick={doJump}><ArrowBigUp className="fill-ui-purple text-ui-purple" style={{ width: "4.6cqw", height: "4.6cqw" }} /></RoundBtn>

        {menu && <StartScreen avatar={sheets.avatar} name={name} level={level} xp={xp} time={time} night={night} onSettings={() => setPanel("config")} onCreate={onCreate} onEnter={() => setMenu(false)} />}

        {toast && !menu && <div className="animate-pop absolute left-1/2 top-[14%] -translate-x-1/2 rounded-full border-[0.2cqw] border-ui-border bg-ui-panel px-[2cqw] py-[0.7cqw] font-extrabold text-ui-ink shadow-ui" style={{ fontSize: "1.3cqw" }}>{toast}</div>}

        {panel && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-ui-dark/40" onClick={() => setPanel(null)}>
            <div className="animate-pop relative rounded-[1.6cqw] border-[0.3cqw] border-ui-border bg-ui-panel p-[2cqw] text-ui-ink shadow-ui" style={{ width: "40cqw", fontSize: "1.3cqw" }} onClick={(e) => e.stopPropagation()}>
              <button aria-label="Fechar" onClick={() => setPanel(null)} className="absolute right-[1cqw] top-[1cqw] rounded-full bg-ui-slot p-[0.4cqw]"><X style={{ width: "1.6cqw", height: "1.6cqw" }} /></button>
              <PanelBody panel={panel} flowers={planted.length} flower={flower} setFlower={setFlower} plant={() => { setTool("flor"); setPanel(null); say(`${FLOWERS[flower] ?? "Flor"} escolhida! Vá até a hortinha e use a mão para plantar 🌱`); }} inv={inv} outfit={outfit} setOutfit={setOutfit} girl={sheets.walk} placed={placed} level={level} setTool={(t) => { setPanel(null); pickTool(t); }} refill={() => { setInv((v) => ({ ...v, flores: v.flores + 5, mudas: v.mudas + 1 })); say("Encomenda recebida! 📦"); setPanel(null); }} toMenu={menu ? null : () => { keys.current.clear(); endJoy(); setPanel(null); setMenu(true); }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** One cell of the flower atlas; the last column is the bloom. */
function FlowerIcon({ flower, size, stage = 3 }: { flower: number; size: number; stage?: number }) {
  return <span className="relative inline-block overflow-hidden" style={{ width: `${size}cqw`, height: `${size}cqw` }}>
    <img src={flowerSheet.url} alt="" draggable={false} className="pixelated absolute max-w-none" style={{ width: "400%", height: `${FLOWERS.length * 100}%`, left: `${-stage * 100}%`, top: `${-flower * 100}%` }} />
  </span>;
}

function RoundBtn({ children, className, size, label, onClick }: { children: ReactNode; className: string; size: number; label: string; onClick: () => void }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} className={`absolute flex items-center justify-center rounded-full border-[0.2cqw] border-ui-border bg-ui-panel shadow-ui transition-transform hover:scale-105 active:scale-90 ${className}`} style={{ width: `${size}cqw`, height: `${size}cqw` }}>
      {children}
    </button>
  );
}

function PanelBody({ panel, flowers, flower, setFlower, plant, inv, outfit, setOutfit, girl, placed, level, setTool, refill, toMenu }: { panel: Exclude<Panel, null>; flowers: number; flower: number; setFlower: (f: number) => void; plant: () => void; inv: Record<string, number>; outfit: Outfit; setOutfit: (o: Outfit) => void; girl: string; placed: Placed[]; level: number; setTool: (t: Tool) => void; refill: () => void; toMenu: (() => void) | null }) {
  if (panel === "correio") return <Mailbox />;
  const title = (t: string) => <h2 className="mb-[1cqw] font-black" style={{ fontSize: "2cqw" }}>{t}</h2>;
  if (panel === "flores") return <>{title("🌸 Escolha a flor para plantar")}
    <div role="radiogroup" aria-label="Flores" className="grid grid-cols-5 gap-[0.6cqw]">{FLOWERS.map((name, i) => <button key={name} role="radio" aria-checked={flower === i} onClick={() => setFlower(i)} className={`flex flex-col items-center rounded-[0.8cqw] p-[0.4cqw] transition-all ${flower === i ? "bg-ui-selected ring-[0.25cqw] ring-ui-sun" : "bg-ui-slot hover:bg-ui-selected/60"}`}><FlowerIcon flower={i} size={5} /><span className="font-bold" style={{ fontSize: "1.1cqw" }}>{name}</span></button>)}</div>
    <p className="mt-[1cqw] text-ui-muted" style={{ fontSize: "1.1cqw" }}>Plante na hortinha em frente à estufa. Cada flor leva uns 10 dias do jogo para crescer toda. Você tem {inv["flores"] ?? 0} para plantar.</p>
    <button onClick={plant} className="mt-[1cqw] w-full rounded-full bg-ui-pink py-[0.6cqw] font-black text-ui-ink">🌱 Plantar {FLOWERS[flower] ?? ""}</button></>;
  if (panel === "inventario") return <>{title("🎒 Inventário")}<div className="grid grid-cols-4 gap-[0.6cqw]">{([["🌸", "Flores", inv["flores"]], ["🌳", "Mudas", inv["mudas"]], ["🪑", "Móveis", inv["moveis"]], ["💧", "Água", inv["agua"]]] as const).map(([i, n, q]) => <div key={n} className="flex flex-col items-center rounded-[0.8cqw] bg-ui-slot p-[0.6cqw]"><span style={{ fontSize: "2.6cqw" }}>{i}</span><span className="font-bold">{n}</span><span className="font-black text-ui-purple">x{q ?? 0}</span></div>)}</div><button onClick={refill} className="mt-[1.2cqw] w-full rounded-full bg-ui-pink py-[0.6cqw] font-black text-ui-ink">📦 Pedir mais suprimentos</button></>;
  if (panel === "personalizar") return <>{title("👕 Personalizar")}
    <div className="flex items-center gap-[1.5cqw]">
      <span role="img" aria-label="Prévia da personagem" className="relative shrink-0 overflow-hidden rounded-[1cqw] bg-ui-slot" style={{ width: "11cqw", height: "11cqw" }}><img src={girl} alt="" draggable={false} className="pixelated absolute max-w-none" style={{ width: "400%", height: "400%", left: 0, top: "-100%" }} /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-[0.7cqw]">{PIECES.map((piece) => <div key={piece.id} role="radiogroup" aria-label={piece.label}>
        <p className="mb-[0.3cqw] font-bold" style={{ fontSize: "1.1cqw" }}>{piece.label}: <span className="text-ui-muted">{piece.colors[outfit[piece.id]]?.[0]}</span></p>
        <div className="flex flex-wrap gap-[0.5cqw]">{piece.colors.map(([name], i) => <button key={name} role="radio" aria-checked={outfit[piece.id] === i} aria-label={`${piece.label}: ${name}`} title={name} onClick={() => setOutfit({ ...outfit, [piece.id]: i })} className={`rounded-full border-[0.15cqw] border-ui-border transition-transform hover:scale-110 ${outfit[piece.id] === i ? "ring-[0.3cqw] ring-ui-purple" : ""}`} style={{ width: "2.4cqw", height: "2.4cqw", background: swatch(piece, i) }} />)}</div>
      </div>)}</div>
    </div>
    <button onClick={() => setOutfit(DEFAULT_OUTFIT)} className="mt-[1.2cqw] w-full rounded-full bg-ui-slot py-[0.5cqw] font-black text-ui-ink">Voltar às roupas originais</button></>;
  if (panel === "jardim") return <>{title("🌿 Jardim")}<p>Flores na hortinha: <b>{flowers}</b></p><p>Enfeites no seu refúgio: <b>{placed.length}</b></p><p className="mt-[0.8cqw] text-ui-muted">Dica: escolha uma flor no botão 🌸 e plante na hortinha em frente à estufa.</p></>;
  if (panel === "mais") return <>{title("Mais ferramentas")}<div className="grid grid-cols-3 gap-[0.6cqw]">{TOOLS.slice(0, 5).map((t) => <button key={t.id} onClick={() => setTool(t.id)} className="rounded-[0.8cqw] bg-ui-slot p-[0.6cqw]"><span style={{ fontSize: "2.4cqw" }}>{t.icon}</span><div className="font-bold">{t.label}</div></button>)}</div></>;
  return <>{title("⚙️ Configurações")}<p>Nível atual: <b>{level}</b></p><p className="mt-[0.6cqw]"><b>Controles:</b> WASD / setas ou joystick para andar · E para interagir · Espaço para pular · 1–6 para ferramentas.</p>{toMenu && <button onClick={toMenu} className="mt-[1.2cqw] rounded-[0.9cqw] border-[0.2cqw] border-ui-border bg-ui-slot px-[1.6cqw] py-[0.6cqw] font-extrabold text-ui-ink">🏠 Tela inicial</button>}</>;
}
