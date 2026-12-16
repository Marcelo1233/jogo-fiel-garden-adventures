import { createFileRoute } from "@tanstack/react-router";
import RefugioGame from "@/components/game/RefugioGame";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Meu Refúgio — jogo aconchegante" },
      { name: "description", content: "Cuide do seu jardim, faça carinho no gatinho e decore seu refúgio ao entardecer." },
      { property: "og:title", content: "Meu Refúgio — jogo aconchegante" },
      { property: "og:description", content: "Cuide do seu jardim, faça carinho no gatinho e decore seu refúgio ao entardecer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RefugioGame,
});
