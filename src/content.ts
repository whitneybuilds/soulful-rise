// Everything people read in the app that isn't an AI reply lives here,
// so Rachel can change any line without touching the screens.

export const feelings = [
  { label: 'Triggered', prompt: "I'm triggered right now." },
  { label: 'Anxious', prompt: "I'm feeling really anxious." },
  { label: "Can't sleep", prompt: "I can't sleep and my mind won't switch off." },
  { label: 'Travel day', prompt: "I'm traveling and I feel off in my body." },
  { label: 'Body feels off', prompt: "Something in my body feels off today." },
  { label: 'Overwhelmed', prompt: "I'm overwhelmed and don't know where to start." },
];

export type Practice = {
  id: string;
  title: string;
  minutes: string;
  tag: string;
  intro: string;
  steps: string[];
};

// Sample practices. Rachel will rewrite these in her own words.
export const practices: Practice[] = [
  {
    id: 'ground',
    title: 'Ground in 60 seconds',
    minutes: '1 min',
    tag: 'triggers',
    intro: "When something lands hard, come back to the room you're in.",
    steps: [
      'Put both feet flat on the floor. Feel the ground hold you.',
      'Look around and name five things you can see. Slowly.',
      'Press your palms together hard for ten seconds. Then let go.',
      'Take one long breath out, longer than the breath in.',
      "Say to yourself: I'm here. I'm safe right now.",
    ],
  },
  {
    id: 'exhale',
    title: 'The long exhale',
    minutes: '2 min',
    tag: 'anxiety',
    intro: 'Your exhale is the brake pedal for your nervous system.',
    steps: [
      'Sit back and drop your shoulders.',
      'Breathe in through your nose for a count of four.',
      'Breathe out through your mouth for a count of eight.',
      'Repeat five rounds. Let each one get a little softer.',
      'Notice one place in your body that feels calmer now.',
    ],
  },
  {
    id: 'landing',
    title: 'Landing in a new city',
    minutes: '5 min',
    tag: 'travel',
    intro: 'Help your body arrive where your passport already is.',
    steps: [
      'Get outside in daylight for ten minutes, even if you are tired.',
      'If you can, stand barefoot on grass or earth.',
      'Drink a big glass of water.',
      'Eat something small at the local mealtime.',
      'Take one short walk with no plan. Let the place meet you.',
    ],
  },
  {
    id: 'jetlag',
    title: 'Jet lag reset',
    minutes: '3 days',
    tag: 'travel',
    intro: 'Three days to get your rhythm back.',
    steps: [
      'Day one: morning light as early as you can, no long naps.',
      'Stay up until at least 9pm local time.',
      'Day two: move your body before noon. A walk counts.',
      'Keep caffeine to the morning only.',
      'Day three: eat at local times and go to bed at the same hour as last night.',
    ],
  },
  {
    id: 'sleep',
    title: 'Sleep wind-down',
    minutes: '10 min',
    tag: 'sleep',
    intro: 'Tell your body the day is over.',
    steps: [
      'Dim every light you can.',
      'Write down everything you are holding. Close the notebook.',
      'Legs up the wall or on a pillow for three minutes.',
      'Hand on your belly. Breathe so your hand rises.',
      "Tell yourself: it will keep until morning.",
    ],
  },
  {
    id: 'gut',
    title: 'Gut check-in',
    minutes: '3 min',
    tag: 'body',
    intro: 'Your gut and your mood talk to each other all day.',
    steps: [
      'Place a hand on your belly and breathe into it three times.',
      'Ask: when did I last eat something real? When did I last drink water?',
      'Notice any tightness without trying to fix it.',
      'Choose one kind thing for your gut today: water, something warm, a slow meal.',
    ],
  },
];

export const safetyLine =
  "Soulful Rise is support, not medical care. If you might hurt yourself or you're in danger, call your local emergency number. In the US, call or text 988.";
