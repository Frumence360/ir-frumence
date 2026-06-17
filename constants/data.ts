export type Verse = {
  reference: string;
  text: string;
};

export const VERSES: Verse[] = [
  {
    reference: "Psaume 23:1",
    text: "L'Éternel est mon berger : je ne manquerai de rien.",
  },
  {
    reference: "Jean 14:27",
    text: "Je vous laisse la paix, je vous donne ma paix. Que votre cœur ne se trouble point.",
  },
  {
    reference: "Philippiens 4:13",
    text: "Je puis tout par celui qui me fortifie.",
  },
  {
    reference: "Ésaïe 41:10",
    text: "Ne crains rien, car je suis avec toi ; ne promène pas des regards inquiets, car je suis ton Dieu.",
  },
  {
    reference: "Matthieu 11:28",
    text: "Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.",
  },
  {
    reference: "Romains 8:28",
    text: "Toutes choses concourent au bien de ceux qui aiment Dieu.",
  },
  {
    reference: "Proverbes 3:5",
    text: "Confie-toi en l'Éternel de tout ton cœur, et ne t'appuie pas sur ta sagesse.",
  },
];

export type GuidedPrayer = {
  id: string;
  title: string;
  duration: number;
  category: "Matin" | "Soir" | "Paix" | "Gratitude" | "Confession";
  steps: string[];
  scripture: string;
};

export const GUIDED_PRAYERS: GuidedPrayer[] = [
  {
    id: "matin-lumiere",
    title: "Lumière du matin",
    duration: 7,
    category: "Matin",
    scripture: "Psaume 5:3",
    steps: [
      "Inspire profondément. Ressens la présence de Dieu autour de toi.",
      "Remercie le Seigneur pour ce nouveau jour qu'il t'offre.",
      "Confie-lui les premières pensées qui montent dans ton cœur.",
      "Demande sa lumière sur les rencontres et les choix d'aujourd'hui.",
      "Termine en silence, le cœur ouvert à sa paix.",
    ],
  },
  {
    id: "paix-anxiete",
    title: "Apaiser l'anxiété",
    duration: 10,
    category: "Paix",
    scripture: "Philippiens 4:6-7",
    steps: [
      "Pose ta main sur ton cœur. Sens ta respiration ralentir.",
      "Nomme à Dieu ce qui pèse en toi, sans le filtrer.",
      "Remets entre ses mains chacune de ces préoccupations.",
      "Reçois sa paix, qui surpasse toute intelligence.",
      "Demeure en silence, accueille ce qu'il te donne.",
    ],
  },
  {
    id: "gratitude",
    title: "Examen de gratitude",
    duration: 5,
    category: "Gratitude",
    scripture: "1 Thessaloniciens 5:18",
    steps: [
      "Repense aux dernières heures qui se sont écoulées.",
      "Identifie trois moments où tu as senti une grâce.",
      "Nomme-les un par un et remercie le Seigneur.",
      "Demande la grâce de garder ce regard reconnaissant.",
    ],
  },
  {
    id: "soir-relire",
    title: "Relire la journée",
    duration: 8,
    category: "Soir",
    scripture: "Psaume 4:8",
    steps: [
      "Repasse les moments forts de ta journée.",
      "Reconnais ce qui t'a éloigné de l'amour.",
      "Reçois le pardon offert, sans culpabilité.",
      "Confie ta nuit, ceux que tu aimes, et endors-toi en paix.",
    ],
  },
  {
    id: "confession",
    title: "Cœur sincère",
    duration: 6,
    category: "Confession",
    scripture: "1 Jean 1:9",
    steps: [
      "Mets-toi en silence devant Dieu.",
      "Laisse-le éclairer ce qui doit l'être.",
      "Confesse ouvertement, sans honte.",
      "Accueille son pardon comme une eau fraîche.",
    ],
  },
];

export type Podcast = {
  id: string;
  title: string;
  speaker: string;
  duration: string;
  category: string;
  description: string;
  date: string;
  isNew?: boolean;
};

export const PODCASTS: Podcast[] = [
  {
    id: "p1",
    title: "Vivre la grâce au quotidien",
    speaker: "Pasteur Daniel Moreau",
    duration: "32 min",
    category: "Enseignement",
    date: "Aujourd'hui",
    isNew: true,
    description:
      "Comment laisser la grâce transformer notre regard sur nous-mêmes et sur les autres dans les petits gestes du quotidien.",
  },
  {
    id: "p2",
    title: "Quand le silence parle",
    speaker: "Sœur Marie-Claire",
    duration: "24 min",
    category: "Méditation",
    date: "Hier",
    isNew: true,
    description:
      "Une invitation à entrer dans le silence intérieur pour écouter la voix de Dieu qui murmure plus qu'elle ne crie.",
  },
  {
    id: "p3",
    title: "La prière des Psaumes",
    speaker: "Théologien Jean-Luc Aubert",
    duration: "41 min",
    category: "Bible",
    date: "Lundi",
    description:
      "Découvrir comment les Psaumes peuvent devenir notre prière dans tous les états de l'âme : joie, peur, colère, espoir.",
  },
  {
    id: "p4",
    title: "Aimer comme Christ a aimé",
    speaker: "Pasteur Élise Dupuis",
    duration: "28 min",
    category: "Vie chrétienne",
    date: "27 avril",
    description:
      "Un appel exigeant et libérateur à aimer en vérité, même quand c'est coûteux.",
  },
  {
    id: "p5",
    title: "Témoignage : retour à la foi",
    speaker: "Mathieu R.",
    duration: "36 min",
    category: "Témoignage",
    date: "25 avril",
    description:
      "Le récit bouleversant d'un chemin de retour, après des années d'errance et de doutes.",
  },
];

export type LiveEvent = {
  id: string;
  title: string;
  host: string;
  status: "live" | "upcoming";
  startsIn?: string;
  viewers?: number;
  schedule?: string;
  category: string;
};

export const LIVE_EVENTS: LiveEvent[] = [
  {
    id: "l1",
    title: "Veillée de prière du soir",
    host: "Communauté Lumière",
    status: "live",
    viewers: 1284,
    category: "Prière",
  },
  {
    id: "l2",
    title: "Culte du dimanche",
    host: "Église Saint-Esprit",
    status: "upcoming",
    startsIn: "Dimanche · 10h00",
    schedule: "Hebdomadaire",
    category: "Culte",
  },
  {
    id: "l3",
    title: "Étude biblique : l'Évangile selon Jean",
    host: "Pasteur Daniel Moreau",
    status: "upcoming",
    startsIn: "Mardi · 20h30",
    schedule: "Tous les mardis",
    category: "Bible",
  },
  {
    id: "l4",
    title: "Adoration & louange",
    host: "Worship Lumière",
    status: "upcoming",
    startsIn: "Vendredi · 21h00",
    schedule: "Tous les vendredis",
    category: "Louange",
  },
];

export type DonationCause = {
  id: string;
  title: string;
  description: string;
  raised: number;
  goal: number;
  supporters: number;
};

export const DONATION_CAUSES: DonationCause[] = [
  {
    id: "c1",
    title: "Soutenir l'application Lumière",
    description:
      "Permettre à chacun d'accéder gratuitement à des contenus de prière, de formation et de méditation.",
    raised: 14820,
    goal: 25000,
    supporters: 412,
  },
  {
    id: "c2",
    title: "Repas chauds pour les sans-abri",
    description:
      "Servir 800 repas par mois aux personnes de la rue, accompagnés d'une écoute fraternelle.",
    raised: 6240,
    goal: 10000,
    supporters: 218,
  },
  {
    id: "c3",
    title: "Mission jeunesse en Afrique de l'Ouest",
    description:
      "Financer la formation de jeunes leaders chrétiens et leurs projets communautaires.",
    raised: 3870,
    goal: 12000,
    supporters: 96,
  },
];

export const DONATION_AMOUNTS = [5, 10, 25, 50, 100];

export const WHATSAPP_GROUP_URL =
  "https://chat.whatsapp.com/EPgh7OC0LblC09kEABdOXM?mode=gi_t";
export const WHATSAPP_CHANNEL_URL: string | null =
  "https://whatsapp.com/channel/0029VbBB2KB77qVVREGsYN1A";
