import { useState, type FormEvent } from "react";
import { ChevronRight, Heart, LogOut, Moon, Settings, Sun, X } from "lucide-react";
import menuBg from "@/assets/tela_inicial_cenario.png.asset.json";
import logo from "@/assets/meu_mundo_logo.png.asset.json";
import { cleanName, NAME_MAX } from "./player";

type Props = {
  avatar: string;
  name: string;
  level: number;
  xp: number;
  time: string;
  night: boolean;
  onSettings: () => void;
  /** Starts a fresh world for a character with this name. */
  onCreate: (name: string) => void;
  /** Goes back into the world already created. */
  onEnter: () => void;
};

const edge = { boxShadow: "0 0.45cqw 0 var(--ui-lilac-edge)" };

/** Title screen: fills the 16:9 stage, so every size here is in cqw like the HUD. */
export default function StartScreen({ avatar, name, level, xp, time, night, onSettings, onCreate, onEnter }: Props) {
  const [card, setCard] = useState<null | "name" | "bye">(null);
  const [draft, setDraft] = useState("");
  const valid = cleanName(draft);
  const submit = (e: FormEvent) => { e.preventDefault(); if (valid) onCreate(valid); };

  return (
    <div className="absolute inset-0 z-20 text-ui-ink">
      <img src={menuBg.url} alt="Casinha de telhado roxo num jardim florido" width={1792} height={1008} className="pixelated absolute inset-0 h-full w-full" draggable={false} fetchPriority="high" />

      {/* perfil */}
      <div className="absolute left-[1.5%] top-[2%] flex items-center" style={{ height: "8.6cqw" }}>
        <div className="relative z-10 h-full overflow-hidden rounded-[1.6cqw] border-[0.3cqw] border-ui-cream bg-ui-avatar" style={{ width: "8.6cqw", ...edge }}>
          <img src={avatar} alt="Retrato da personagem" className="pixelated h-full w-full object-cover object-top" />
        </div>
        <div className="-ml-[1cqw] flex h-[84%] flex-col justify-center rounded-r-[1.6cqw] border-[0.25cqw] border-ui-cream bg-ui-lilac-soft pl-[2.1cqw] pr-[1.3cqw]" style={{ width: "17cqw", ...edge }}>
          <div className="flex items-center gap-[0.5cqw] font-black" style={{ fontSize: "1.7cqw", lineHeight: 1.1 }}>
            <span className="truncate" data-testid="menu-name">{name || "Sua personagem"}</span>
            <Heart className="shrink-0 fill-ui-purple text-ui-purple" style={{ width: "1.5cqw", height: "1.5cqw" }} />
          </div>
          <div className="font-extrabold" style={{ fontSize: "1.45cqw" }}>Nível {level}</div>
          <div className="mt-[0.4cqw] overflow-hidden rounded-full bg-ui-track" style={{ height: "0.9cqw" }}>
            <div className="h-full rounded-full bg-ui-purple" style={{ width: `${xp}%` }} />
          </div>
        </div>
      </div>

      {/* relógio e configurações */}
      <div className="absolute right-[7.8%] top-[2.6%] flex items-center justify-between rounded-[1.2cqw] bg-ui-dark px-[1cqw] font-extrabold text-ui-cream" style={{ width: "12.2cqw", height: "4.3cqw", fontSize: "2.1cqw" }}>
        {night ? <Moon className="fill-ui-sun text-ui-sun" style={{ width: "2.5cqw", height: "2.5cqw" }} /> : <Sun className="fill-ui-sun text-ui-sun" style={{ width: "2.7cqw", height: "2.7cqw" }} />}
        <span>{time}</span>
      </div>
      <button aria-label="Configurações" title="Configurações" onClick={onSettings} className="absolute right-[1.4%] top-[2.2%] flex items-center justify-center rounded-[1.4cqw] border-[0.25cqw] border-ui-cream bg-ui-lilac-soft transition-transform hover:scale-105 active:scale-95" style={{ width: "5.2cqw", height: "5.2cqw", ...edge }}>
        <Settings className="text-ui-purple" style={{ width: "3.1cqw", height: "3.1cqw" }} strokeWidth={2.5} />
      </button>

      {/* título */}
      <h1 className="absolute left-[33%] top-[1%] m-0" style={{ width: "42cqw" }}>
        <img src={logo.url} alt="Meu Mundo" width={1200} height={463} className="pixelated block h-auto w-full" draggable={false} />
      </h1>
      <p className="absolute left-[54.5%] top-[32%] m-0 flex -translate-x-1/2 items-center gap-[0.7cqw] whitespace-nowrap rounded-full border-[0.2cqw] border-ui-lilac-edge bg-ui-lilac-soft px-[2.2cqw] py-[0.55cqw] font-extrabold" style={{ fontSize: "1.6cqw" }}>
        Seu mundo, do seu jeito <Heart className="fill-ui-purple text-ui-purple" style={{ width: "1.7cqw", height: "1.7cqw" }} />
      </p>

      {/* botões principais */}
      <button onClick={() => setCard("name")} className="absolute left-[42%] top-[46%] flex items-center rounded-[2cqw] border-[0.3cqw] border-ui-lilac-edge bg-ui-lilac px-[3cqw] font-black transition-transform hover:scale-[1.02] active:scale-[0.98]" style={{ width: "41.5cqw", height: "9.4cqw", fontSize: "2.5cqw", ...edge }}>
        <span aria-hidden="true" style={{ fontSize: "4.4cqw", lineHeight: 1 }}>🌱</span>
        <span className="flex-1 text-center">Criar Meu Mundo</span>
        <ChevronRight aria-hidden="true" style={{ width: "3.2cqw", height: "3.2cqw" }} strokeWidth={4} />
      </button>
      <button onClick={() => (name ? onEnter() : setCard("name"))} className="absolute left-[42%] top-[66%] flex items-center rounded-[2cqw] border-[0.3cqw] border-ui-lilac-edge bg-ui-lilac-soft px-[3cqw] font-black transition-transform hover:scale-[1.02] active:scale-[0.98]" style={{ width: "41.5cqw", height: "8.2cqw", fontSize: "2.5cqw", ...edge }}>
        <span aria-hidden="true" style={{ fontSize: "4.2cqw", lineHeight: 1 }}>🚪</span>
        <span className="flex-1 text-center">Entrar no Meu Mundo</span>
        <ChevronRight aria-hidden="true" style={{ width: "3.2cqw", height: "3.2cqw" }} strokeWidth={4} />
      </button>

      <button onClick={() => setCard("bye")} className="absolute bottom-[4%] left-[2.3%] flex items-center justify-center gap-[1cqw] rounded-[1.4cqw] border-[0.25cqw] border-ui-lilac-edge bg-ui-lilac-soft font-black transition-transform hover:scale-105 active:scale-95" style={{ width: "12.5cqw", height: "4.6cqw", fontSize: "1.9cqw", ...edge }}>
        <LogOut aria-hidden="true" className="text-ui-purple" style={{ width: "2.4cqw", height: "2.4cqw" }} strokeWidth={3} /> Sair
      </button>

      {card && (
        <div className="absolute inset-0 flex items-center justify-center bg-ui-dark/50" onClick={() => setCard(null)}>
          <div role="dialog" aria-label={card === "name" ? "Criar meu mundo" : "Sair"} className="animate-pop relative rounded-[1.8cqw] border-[0.3cqw] border-ui-lilac-edge bg-ui-panel p-[2.4cqw] text-center" style={{ width: "38cqw", fontSize: "1.5cqw" }} onClick={(e) => e.stopPropagation()}>
            <button aria-label="Fechar" onClick={() => setCard(null)} className="absolute right-[1cqw] top-[1cqw] rounded-full bg-ui-slot p-[0.4cqw]"><X style={{ width: "1.6cqw", height: "1.6cqw" }} /></button>
            {card === "name" ? (
              <form onSubmit={submit} className="flex flex-col items-center gap-[1.2cqw]">
                <h2 className="m-0 font-black" style={{ fontSize: "2.2cqw" }}>🌱 Criar Meu Mundo</h2>
                <label htmlFor="nome-personagem" className="font-extrabold">Como sua personagem se chama?</label>
                <input id="nome-personagem" autoFocus autoComplete="off" value={draft} maxLength={NAME_MAX} onChange={(e) => setDraft(e.target.value)} placeholder="Nome da personagem" className="w-full rounded-[1cqw] border-[0.25cqw] border-ui-lilac-edge bg-ui-cream px-[1.2cqw] py-[0.8cqw] text-center font-extrabold text-ui-ink outline-hidden focus:border-ui-purple" style={{ fontSize: "1.9cqw" }} />
                {name && <p className="m-0 font-bold text-ui-muted" style={{ fontSize: "1.25cqw" }}>O mundo de {name} será trocado por um novo, do zero.</p>}
                <button type="submit" disabled={!valid} className="rounded-[1.2cqw] border-[0.25cqw] border-ui-lilac-edge bg-ui-lilac px-[3cqw] py-[0.8cqw] font-black transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100" style={{ fontSize: "1.8cqw", ...edge }}>Começar</button>
              </form>
            ) : (
              <div className="flex flex-col items-center gap-[1.2cqw]">
                <h2 className="m-0 font-black" style={{ fontSize: "2.2cqw" }}>Até logo{name ? `, ${name}` : ""}! 💜</h2>
                <p className="m-0 font-bold text-ui-muted">Seu mundo espera por você. Pode fechar esta aba quando quiser.</p>
                <button onClick={() => setCard(null)} className="rounded-[1.2cqw] border-[0.25cqw] border-ui-lilac-edge bg-ui-lilac px-[3cqw] py-[0.8cqw] font-black transition-transform hover:scale-105 active:scale-95" style={{ fontSize: "1.8cqw", ...edge }}>Voltar</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
