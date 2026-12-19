import { createFileRoute } from "@tanstack/react-router";
import RefugioGame from "@/components/game/RefugioGame";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Meu Mundo — jogo aconchegante" },
      { name: "description", content: "Cuide do seu jardim, faça carinho no gatinho e decore o seu mundo do seu jeito." },
      { property: "og:title", content: "Meu Mundo — jogo aconchegante" },
      { property: "og:description", content: "Cuide do seu jardim, faça carinho no gatinho e decore o seu mundo do seu jeito." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RefugioGame,
});
