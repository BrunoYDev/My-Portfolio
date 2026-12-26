export type Lang = "pt" | "en" | "de";
const t = (pt: string, en: string, de: string) => ({ pt, en, de });
export const copy = {
  projects: t("Projetos", "Projects", "Projekte"),
  about: t("Sobre", "About", "Über mich"),
  contact: t("Contato", "Contact", "Kontakt"),
  intro: t(
    "Crio jogos, desenvolvo engines 3D e orquestro agentes de IA para transformar protótipos em software que roda no mundo real.",
    "I make games, build 3D engines and orchestrate AI agents to turn prototypes into software people use.",
    "Ich entwickle Spiele und 3D-Engines und koordiniere KI-Agenten, um aus Prototypen alltagstaugliche Software zu machen.",
  ),
  explore: t("Ver projetos", "View projects", "Projekte ansehen"),
  channel: t("Canal", "Channel", "Kanal"),
  picture: t("Imagem", "Image", "Bild"),
  tv: t(
    "TV 3D. Use as setas para girar e Enter para mudar de canal.",
    "3D TV. Use arrows to rotate and Enter to change channels.",
    "3D-Fernseher. Mit Pfeiltasten drehen und mit Enter umschalten.",
  ),
  language: t("Idioma", "Language", "Sprache"),
  prev: t("Imagem anterior", "Previous image", "Vorheriges Bild"),
  next: t("Próxima imagem", "Next image", "Nächstes Bild"),
  zoom: t("Ampliar", "Enlarge", "Vergrößern"),
  close: t("Fechar", "Close", "Schließen"),
  bio: t(
    "Sou Bruno Rodrigues Garcia, desenvolvedor brasileiro. Gosto de construir as ferramentas que uso para criar jogos. No meu laboratório, alterno entre animar personagens no Blender, programar em Rust e testar como agentes de IA podem trabalhar em equipe.",
    "I’m Bruno Rodrigues Garcia, a Brazilian developer. I like building the tools I use to make games. In my lab I switch between animating characters in Blender, writing Rust and testing how AI agents can work together.",
    "Ich bin Bruno Rodrigues Garcia, Entwickler aus Brasilien. Die Werkzeuge für meine Spiele baue ich gern selbst. In meinem Labor animiere ich Figuren in Blender, programmiere in Rust und teste, wie KI-Agenten zusammenarbeiten können.",
  ),
  up: t("Voltar ao topo", "Back to top", "Nach oben"),
  site: t("Visitar site", "Visit website", "Website öffnen"),
};
export const projects = [
  {
    title: "Godot AI Game Factory",
    tech: "Python · Godot · Blender",
    type: t("Orquestração de IA", "AI orchestration", "KI-Orchestrierung"),
    desc: t(
      "Montei uma fábrica de jogos em que agentes de IA dividem o trabalho de programar, criar modelos e testar cenas. A equipe confere o resultado com capturas do próprio Godot. Scrap Core é um dos jogos que saíram desse processo.",
      "I built a game factory where AI agents split the work of coding, modeling and testing scenes. They check the results against captures from Godot itself. Scrap Core is one of the games they produced.",
      "In meiner Spielefabrik teilen sich KI-Agenten die Programmierung, Modellierung und Szenentests. Sie prüfen die Ergebnisse anhand von Aufnahmen direkt aus Godot. So entstand unter anderem Scrap Core.",
    ),
    images: [
      "factory/01-scrap-core-arena",
      "factory/02-scrap-core-workshop",
      "factory/03-scrap-core-boss",
      "factory/04-dungeon-crawler",
      "factory/05-arcade-racer",
      "factory/06-energy-beacon",
    ],
  },
  {
    title: "MMO Sazonal",
    tech: "Rust · wgpu · Vulkan · Renet",
    type: t("Engine multiplayer", "Multiplayer engine", "Multiplayer-Engine"),
    desc: t(
      "Estou criando uma engine 3D para um MMO com câmeras em primeira e terceira pessoa. Um dos desafios é fazer o movimento responder na hora, mesmo quando o servidor ainda está validando a ação.",
      "I’m building a 3D engine for an MMO with first- and third-person views. One challenge is making movement feel immediate while the server is still validating each action.",
      "Ich entwickle eine 3D-Engine für ein MMO mit Ego- und Third-Person-Perspektive. Die Bewegung soll sich direkt anfühlen, während der Server die Aktion noch prüft.",
    ),
    images: [
      "mmo/01-fps-grip",
      "mmo/02-arms-rig",
      "mmo/03-ik-motion",
      "mmo/04-character-scale",
    ],
  },
  {
    title: "MSERVIC",
    tech: "TypeScript · React · Supabase",
    type: t(
      "Automação de serviços",
      "Field service automation",
      "Außendienst-Automatisierung",
    ),
    url: "https://mservic.com.br",
    desc: t(
      "Integrei os portais das seguradoras à central de atendimento e ao aplicativo dos técnicos. O sistema acompanha cada ordem de serviço da oferta ao checklist final e avisa a equipe pelo WhatsApp.",
      "I connected insurance portals to an operations dashboard and a mobile app for technicians. The system tracks each job from the first offer to the final checklist and updates the team via WhatsApp.",
      "Ich habe Versicherungsportale mit der Zentrale und einer App für den Außendienst verbunden. Das System begleitet jeden Auftrag vom Angebot bis zur letzten Checkliste und informiert das Team per WhatsApp.",
    ),
    images: [
      "mservic/site",
      "mservic/01-central-otp",
      "mservic/03-campo-mobile",
    ],
  },
  {
    title: "Extraction RPG",
    tech: "Rust · Macroquad · Android",
    type: t("Jogo mobile", "Mobile game", "Handyspiel"),
    desc: t(
      "Um RPG em primeira pessoa para jogar com uma mão. Cada andar é gerado a cada partida. Também criei um laboratório de pixel art para testar as animações dos inimigos quadro a quadro.",
      "A first-person RPG designed for one-handed play. Each run generates new floors. I also built a pixel art lab to test enemy animations frame by frame.",
      "Ein Rollenspiel aus der Ego-Perspektive für eine Hand. Bei jedem Durchlauf entstehen neue Etagen. In meinem Pixel-Art-Labor teste ich die Gegneranimationen Bild für Bild.",
    ),
    images: [
      "rpg/01-combat-strike",
      "rpg/02-dungeon-goblin",
      "rpg/03-levelup-cards",
      "rpg/04-ai-spritesheet",
    ],
  },
  {
    title: "Baotaro: The Awakened",
    tech: "Rust · Macroquad · Godot",
    type: t("Plataforma 2D", "2D platformer", "2D-Plattformer"),
    desc: t(
      "Comecei este jogo de ação no Godot e agora desenvolvo uma engine própria em Rust. Quando Baotaro vira uma bola, a colisão muda junto com a animação para que ele possa atravessar túneis.",
      "I started this action platformer in Godot and am building a custom Rust engine for it. When Baotaro rolls into a ball, his collision shape changes with the animation so he can fit through tunnels.",
      "Dieser Plattformer begann in Godot. Jetzt entwickle ich dafür eine eigene Rust-Engine. Wenn Baotaro sich einrollt, passt sich die Kollisionsform an die Animation an, damit er durch Tunnel passt.",
    ),
    images: ["baotaro/01-player-animations", "baotaro/02-enemies-and-tileset"],
  },
  {
    title: "Amora Finanças",
    tech: "Python · SQLite · Pluggy",
    type: t("Finanças pessoais", "Personal finance", "Persönliche Finanzen"),
    desc: t(
      "Criei um painel que reúne contas bancárias e projeta os gastos dos próximos meses. Ele cruza parcelas e despesas recorrentes para mostrar quanto ainda dá para gastar.",
      "I built a dashboard that brings bank accounts together and projects spending over the coming months. It factors in installments and recurring bills to show how much is left to spend.",
      "Mein Dashboard führt Bankkonten zusammen und berechnet die Ausgaben der nächsten Monate. Es berücksichtigt Raten und laufende Kosten und zeigt, wie viel Geld noch übrig ist.",
    ),
    images: [
      "amora/01-dashboard-dark",
      "amora/02-dashboard-light",
      "amora/03-access-portal",
    ],
  },
];
