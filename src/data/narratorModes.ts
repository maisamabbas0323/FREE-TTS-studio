/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface NarratorMode {
  id: string;
  name: string;
  description: string;
  instruction: string;
  defaultSpeed?: number;
  deliverySettings?: string;
  iconName: string; // Used to match Lucide icons dynamically
}

export const NARRATOR_MODES: NarratorMode[] = [
  {
    id: 'storytelling',
    name: 'Storytelling',
    description: 'Warm, expressive delivery with natural pacing and narrative depth.',
    instruction: 'Speak in an engaging, highly expressive, and warm storytelling voice. Use natural pauses, dramatic beats, and a friendly tone.',
    defaultSpeed: 0.95,
    deliverySettings: 'Expressive / Warm',
    iconName: 'BookOpen'
  },
  {
    id: 'documentary',
    name: 'Documentary',
    description: 'Authoritative, calm, objective, and deeply informative style.',
    instruction: 'Deliver text in a cinematic, authoritative, and calm documentary narrative style. Speak with measured weight, high clarity, and factual presence.',
    defaultSpeed: 0.90,
    deliverySettings: 'Measured / Objective',
    iconName: 'Compass'
  },
  {
    id: 'cinematic',
    name: 'Cinematic',
    description: 'Epic, deep, movie-trailer quality with sweeping theatrical weight.',
    instruction: 'Adopt a deep, cinematic, epic trailer style. Speak with immense resonance, low pitch, sweeping dramatic weight, and theatrical intensity.',
    defaultSpeed: 0.85,
    deliverySettings: 'Resonant / Epic',
    iconName: 'Clapperboard'
  },
  {
    id: 'podcast',
    name: 'Podcast',
    description: 'Relaxed, organic, conversational, and highly intimate voice.',
    instruction: 'Deliver text in a relaxed, casual, and authentic podcast host persona. Sound near-mic, intimate, friendly, and unscripted.',
    defaultSpeed: 1.00,
    deliverySettings: 'Authentic / Intimate',
    iconName: 'Mic'
  },
  {
    id: 'news',
    name: 'News',
    description: 'Clear, crisp, objective, and highly professional delivery.',
    instruction: 'Speak in a professional, clear, crisp, and objective journalism style. Emphasize standard pronunciations and steady news pacing.',
    defaultSpeed: 1.05,
    deliverySettings: 'Crisp / Objective',
    iconName: 'Newspaper'
  },
  {
    id: 'audiobook',
    name: 'Audiobook',
    description: 'Clear articulation, balanced pacing, and steady focus.',
    instruction: 'Deliver text in a clear, consistent, and balanced audiobook reading cadence. Articulate every syllable with professional vocal posture.',
    defaultSpeed: 1.00,
    deliverySettings: 'Articulate / Consistent',
    iconName: 'Book'
  },
  {
    id: 'educational',
    name: 'Educational',
    description: 'Patient, instructional, clear, and highly encouraging tone.',
    instruction: 'Speak like an encouraging teacher. Use a patient, slow, instructional, and highly clear voice designed for optimal comprehension.',
    defaultSpeed: 0.90,
    deliverySettings: 'Patient / Clear',
    iconName: 'GraduationCap'
  },
  {
    id: 'calm',
    name: 'Calm',
    description: 'Soft, soothing, and eye-level speaking cadence.',
    instruction: 'Use a gentle, soft, and soothing voice. Reduce vocal sharpness, speak with peace, warmth, and low-stress inflection.',
    defaultSpeed: 0.85,
    deliverySettings: 'Soothed / Gentle',
    iconName: 'Wind'
  },
  {
    id: 'conversational',
    name: 'Conversational',
    description: 'Friendly, peer-to-peer, natural, and accessible flow.',
    instruction: 'Speak in a friendly, conversational, peer-to-peer tone. Sound accessible, lighthearted, and natural, as if talking directly to a friend.',
    defaultSpeed: 1.00,
    deliverySettings: 'Peer-to-Peer / Natural',
    iconName: 'MessageSquare'
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Polished, authoritative, confident, and direct pacing.',
    instruction: 'Speak with high confidence, polished vocabulary posture, and direct, credible vocal structure suitable for authoritative narration.',
    defaultSpeed: 1.00,
    deliverySettings: 'Credible / Polished',
    iconName: 'Award'
  },
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Structured, formal, executive, and business-focused.',
    instruction: 'Use a professional, formal, structured executive style. Speak with moderate, confident pacing suitable for corporate events and annual reports.',
    defaultSpeed: 1.00,
    deliverySettings: 'Executive / Formal',
    iconName: 'Briefcase'
  },
  {
    id: 'inspirational',
    name: 'Inspirational',
    description: 'Uplifting, optimistic, visionary, and motivating energy.',
    instruction: 'Infuse your delivery with motivational warmth, visionary optimism, and uplifting, slightly emotional energy designed to inspire audiences.',
    defaultSpeed: 0.95,
    deliverySettings: 'Uplifting / Warm',
    iconName: 'Sparkles'
  },
  {
    id: 'dramatic',
    name: 'Dramatic',
    description: 'High emotional stakes, intense, and deeply expressive.',
    instruction: 'Deliver text with intense dramatic gravity, emotional weight, and deep theatrical expression to convey high-stakes narrative action.',
    defaultSpeed: 0.90,
    deliverySettings: 'Intense / Emotional',
    iconName: 'Theater'
  },
  {
    id: 'mystery',
    name: 'Mystery',
    description: 'Low, intriguing, curious, and whispered vocal tone.',
    instruction: 'Speak in a low, curious, and highly intriguing tone. Emphasize mystery, shadow, and soft, hushed, deliberate pronunciations.',
    defaultSpeed: 0.88,
    deliverySettings: 'Intriguing / Soft',
    iconName: 'Eye'
  },
  {
    id: 'suspense',
    name: 'Suspense',
    description: 'Tense, breathy, urgent, and slow, calculating paces.',
    instruction: 'Speak with calculated tension, a slightly breathy and urgent undertone. Pause unpredictably to build a sense of impending action.',
    defaultSpeed: 0.85,
    deliverySettings: 'Tense / Urgent',
    iconName: 'Flame'
  },
  {
    id: 'horror',
    name: 'Horror',
    description: 'Eerie, chilling, whisper-laced, and gothic delivery.',
    instruction: 'Adopt a chilling, eerie, and gothic delivery. Integrate dark vocal color, whispered tones, and a scary, unsettling pacing.',
    defaultSpeed: 0.80,
    deliverySettings: 'Chilling / Whispered',
    iconName: 'Ghost'
  },
  {
    id: 'fantasy',
    name: 'Fantasy',
    description: 'Magical, whimsical, classical, and storytelling style.',
    instruction: 'Speak in a magical, whimsical, and classical voice. Bring elements of epic folklore, ancient wisdom, and light storytelling wonder to the reading.',
    defaultSpeed: 0.95,
    deliverySettings: 'Magical / Whimsical',
    iconName: 'Wand2'
  },
  {
    id: 'children',
    name: 'Children',
    description: 'Playful, lively, animated, and friendly voice.',
    instruction: 'Use an animated, high-energy, playful, and friendly voice. Make vocal pitch varied and dramatic to engage young audiences with cartoon-like warmth.',
    defaultSpeed: 1.05,
    deliverySettings: 'Playful / Animated',
    iconName: 'Smile'
  },
  {
    id: 'meditation',
    name: 'Meditation',
    description: 'Extremely slow, tranquil, spacious, and mindful pauses.',
    instruction: 'Deliver text in an extremely slow, mindful, spacious, and deeply tranquil voice. Pause long between sentences to foster deep relaxation.',
    defaultSpeed: 0.75,
    deliverySettings: 'Mindful / Spacious',
    iconName: 'Heart'
  },
  {
    id: 'historical',
    name: 'Historical',
    description: 'Classic, vintage, archival, and nostalgic narration.',
    instruction: 'Speak in a classic, archival, vintage, and nostalgic style. Sound dignified, wise, and historical as if reading from an ancient chronicle.',
    defaultSpeed: 0.90,
    deliverySettings: 'Dignified / Nostalgic',
    iconName: 'Hourglass'
  },
  {
    id: 'sports',
    name: 'Sports Commentary',
    description: 'High energy, rapid-fire, enthusiastic, and descriptive.',
    instruction: 'Adopt a rapid-fire, enthusiastic, and high-energy sports commentator voice. Speak with urgency, excitement, and explosive emphasis.',
    defaultSpeed: 1.15,
    deliverySettings: 'Excited / Rapid-Fire',
    iconName: 'Trophy'
  },
  {
    id: 'advertising',
    name: 'Advertising',
    description: 'Persuasive, clean, charming, and highly marketable.',
    instruction: 'Speak in a persuasive, charming, polished, and commercial-ready style. Sound highly marketable, enthusiastic, crisp, and brand-centered.',
    defaultSpeed: 1.05,
    deliverySettings: 'Charming / Marketable',
    iconName: 'Megaphone'
  },
  {
    id: 'newsanchor',
    name: 'News Anchor',
    description: 'Formal, authoritative television news broadcast style.',
    instruction: 'Speak like a professional television news anchor. Deliver with formal confidence, impeccable diction, and bold, declarative vocal authority.',
    defaultSpeed: 1.05,
    deliverySettings: 'Broadcasting / Bold',
    iconName: 'Tv'
  },
  {
    id: 'character',
    name: 'Character Narration',
    description: 'Distinct theatrical vocal color and high role-play flair.',
    instruction: 'Engage distinct theatrical vocal coloring, deep character acting, and narrative role-play flair to bring active dialogue to life.',
    defaultSpeed: 0.95,
    deliverySettings: 'Acting / Theatrical',
    iconName: 'UserCircle2'
  },
  {
    id: 'energetic',
    name: 'Energetic',
    description: 'Vibrant, fast-paced, highly active, and punchy cadence.',
    instruction: 'Deliver with high vitality, vibrant tone, fast pacing, and punchy, upbeat emphasis designed to maximize listener adrenaline.',
    defaultSpeed: 1.12,
    deliverySettings: 'Vibrant / Adrenaline',
    iconName: 'Zap'
  }
];
