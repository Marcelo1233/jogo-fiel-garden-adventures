import { useState } from "react";

// Sample in-world letters, not messages from an external email service.
const LETTERS = [
  { id: "welcome", sender: "Vizinhos do refúgio", subject: "Bem-vinda ao seu refúgio", body: "Que alegria ter você por aqui! Esta casinha agora é o seu cantinho de paz. Explore o jardim, cuide das plantinhas e aproveite o entardecer. Sempre haverá um lugar para você entre nós. Com carinho, seus novos vizinhos 💜" },
  { id: "garden", sender: "Clube do Jardim", subject: "Um jardim cheio de vida", body: "Olá, nova jardineira! A horta está esperando por você. Escolha as sementes, plante nos canteiros e regue com cuidado. Se a água acabar, o lago pode encher seu regador. Que o seu refúgio floresça! 🌱" },
  { id: "cat", sender: "Uma amiga da vila", subject: "Um amigo de quatro patas", body: "Vi um gatinho laranja passeando perto da sua casa. Ele parece gostar muito da sua companhia! Chegue pertinho e faça carinho com a mãozinha. Às vezes, tudo o que precisamos é de um amigo e um pouco de aconchego. 🐾" },
];

export default function Mailbox() {
  const [selected, setSelected] = useState<string | null>(null);
  const letter = LETTERS.find((item) => item.id === selected);
  return <section aria-label="Cartas recebidas">
    <h2 className="mb-[0.5cqw] text-[2cqw] font-black">💌 Caixa de correio</h2>
    {letter ? <>
      <button onClick={() => setSelected(null)} className="mb-[1cqw] rounded-full bg-ui-slot px-[1cqw] py-[0.5cqw] font-bold text-ui-purple">← Voltar às cartas</button>
      <article className="rounded-[1cqw] border-[0.15cqw] border-ui-border bg-ui-cream p-[1.4cqw]">
        <h3 className="mb-[0.4cqw] text-[1.7cqw] font-black">{letter.subject}</h3>
        <p className="mb-[1cqw] text-ui-muted">De: {letter.sender}</p>
        <p className="leading-relaxed">{letter.body}</p>
      </article>
    </> : <>
      <p className="mb-[1cqw] text-ui-muted">3 cartas recebidas · Cartas de exemplo do refúgio</p>
      <div className="flex flex-col gap-[0.7cqw]">{LETTERS.map((item) => <button key={item.id} onClick={() => setSelected(item.id)} aria-label={`Ler carta: ${item.subject}`} className="rounded-[1cqw] bg-ui-slot p-[1cqw] text-left transition-colors hover:bg-ui-selected">
        <span className="block font-black">✉️ {item.subject}</span>
        <span className="text-ui-muted">De: {item.sender}</span>
      </button>)}</div>
    </>}
  </section>;
}