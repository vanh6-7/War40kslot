import {
  BeastId,
  BeastSkillKind,
  CoreSymbolId,
  DragonEvolution,
  Rarity,
  TraitId,
} from '../types/game';

const AUDIO_SETTINGS_KEY = 'thanhco40k_audio_v1';
const JACKPOT_SFX_PATH =
  '/assets/aistudio/Casino_jackpot_win_Sound_Effect_-_Soundboard_Link__ca1253a2.mp3';

// Warhammer 40K Epic Grimdark War Symphony — 72 BPM (4/4), 16-bar dual movement in D Minor / Phrygian Dominant
// Movement I (Bars 0-7): "Bi Ca Ngai Vang" (Solemn, Dark, Tragic Requiem)
// Movement II (Bars 8-15): "Thap Tu Chinh Dam Mau" (Heroic, Warlike, Monumental Crusade)
const BGM_BPM = 72;
const BGM_BEAT_SEC = 60 / BGM_BPM; // 0.833333s
const BGM_EIGHTH_SEC = BGM_BEAT_SEC / 2; // 0.416667s
const BGM_BAR_SEC = BGM_BEAT_SEC * 4; // 3.333333s
const BGM_TOTAL_BARS = 16;

interface WarSymphonyBar {
  bass: number;          // 16' organ pedal / sub bass (Hz)
  organ: number[];       // Great pipe organ voicing (Hz)
  choir: number[];       // Monastic Gregorian choir chord (Hz)
  brass: number[];       // Imperial war horns / contrabass trombones (Hz)
  bell?: number;         // Iron cathedral bell pitch on downbeat (Hz)
  intensity: 1 | 2 | 3;  // 1 = solemn requiem, 2 = building dread, 3 = full crusade war
  fillAtEnd?: boolean;   // Thunderous war-drum crescendo roll into next bar
  brassPattern: 'swell' | 'march' | 'fanfare' | 'surge';
  // Sparse expressive melody events: [eighthStepInBar (0..7), freqHz, durationEighths, gainMul]
  melody: ReadonlyArray<readonly [number, number, number, number]>;
}

const WAR_SYMPHONY_BARS: ReadonlyArray<WarSymphonyBar> = [
  // === MOVEMENT I: BI CA NGAI VANG (Tragic, Dark, Solemn) ===
  // Bar 0: Dm — Deep cathedral bell, somber organ, tragic Dies Irae sigh
  {
    bass: 36.71,
    organ: [146.83, 174.61, 220.0, 293.66],
    choir: [146.83, 220.0, 349.23],
    brass: [73.42, 110.0],
    bell: 146.83,
    intensity: 1,
    brassPattern: 'swell',
    melody: [
      [0, 349.23, 3.0, 0.85], // F4
      [3, 329.63, 1.0, 0.72], // E4
      [4, 293.66, 4.0, 0.92], // D4
    ],
  },
  // Bar 1: Dm/C — Descending tragic bass lament
  {
    bass: 65.41,
    organ: [130.81, 174.61, 220.0, 293.66],
    choir: [130.81, 220.0, 349.23],
    brass: [65.41, 110.0],
    intensity: 1,
    brassPattern: 'swell',
    melody: [
      [0, 329.63, 2.0, 0.78], // E4
      [2, 293.66, 2.0, 0.82], // D4
      [4, 261.63, 2.0, 0.75], // C4
      [6, 293.66, 2.0, 0.85], // D4
    ],
  },
  // Bar 2: Bb — Heavy grief & soaring tragedy
  {
    bass: 58.27,
    organ: [116.54, 146.83, 174.61, 233.08],
    choir: [116.54, 174.61, 293.66],
    brass: [58.27, 87.31, 116.54],
    intensity: 1,
    brassPattern: 'swell',
    melody: [
      [0, 466.16, 3.0, 0.92], // Bb4
      [3, 440.0, 1.0, 0.85],  // A4
      [4, 392.0, 2.0, 0.82],  // G4
      [6, 349.23, 2.0, 0.86], // F4
    ],
  },
  // Bar 3: A7(b9) — Grimdark Phrygian tension + horn flare
  {
    bass: 55.0,
    organ: [110.0, 138.59, 164.81, 233.08],
    choir: [110.0, 164.81, 277.18],
    brass: [55.0, 82.41, 110.0],
    intensity: 2,
    fillAtEnd: true,
    brassPattern: 'surge',
    melody: [
      [0, 329.63, 4.0, 0.9],  // E4
      [4, 277.18, 2.5, 0.92], // C#4 (harmonic minor bite!)
      [6.5, 329.63, 1.5, 0.84], // E4
    ],
  },
  // Bar 4: Dm — Cathedral bell tolls again; war drums grow closer
  {
    bass: 36.71,
    organ: [146.83, 174.61, 220.0, 293.66],
    choir: [146.83, 220.0, 293.66, 349.23],
    brass: [73.42, 110.0, 146.83],
    bell: 146.83,
    intensity: 2,
    brassPattern: 'march',
    melody: [
      [0, 440.0, 3.0, 0.95],  // A4
      [3, 392.0, 1.0, 0.84],  // G4
      [4, 349.23, 2.0, 0.88], // F4
      [6, 329.63, 2.0, 0.84], // E4
    ],
  },
  // Bar 5: Gm — Dark relentless mourning
  {
    bass: 49.0,
    organ: [146.83, 196.0, 233.08, 293.66],
    choir: [146.83, 196.0, 293.66, 392.0],
    brass: [49.0, 73.42, 98.0],
    intensity: 2,
    brassPattern: 'march',
    melody: [
      [0, 392.0, 3.0, 0.95],  // G4
      [3, 349.23, 1.0, 0.85], // F4
      [4, 311.13, 2.0, 0.9],  // Eb4 (Neapolitan omen!)
      [6, 293.66, 2.0, 0.88], // D4
    ],
  },
  // Bar 6: Eb (Neapolitan bII) — Iconic tragic dark cinematic majesty
  {
    bass: 38.89,
    organ: [155.56, 196.0, 233.08, 311.13],
    choir: [155.56, 233.08, 311.13, 392.0],
    brass: [77.78, 116.54, 155.56],
    bell: 116.54,
    intensity: 2,
    brassPattern: 'surge',
    melody: [
      [0, 466.16, 4.0, 1.0],  // Bb4
      [4, 392.0, 2.0, 0.92],  // G4
      [6, 311.13, 2.0, 0.9],  // Eb4
    ],
  },
  // Bar 7: A — Massive war timpani & Titan horn surge into the Crusade!
  {
    bass: 55.0,
    organ: [110.0, 164.81, 220.0, 277.18],
    choir: [110.0, 164.81, 220.0, 277.18],
    brass: [55.0, 82.41, 110.0, 164.81],
    intensity: 2,
    fillAtEnd: true,
    brassPattern: 'surge',
    melody: [
      [0, 329.63, 2.0, 0.94], // E4
      [2, 440.0, 2.0, 1.0],   // A4
      [4, 554.37, 2.5, 1.05], // C#5
      [6.5, 523.25, 1.5, 0.95], // C5 -> launches to D5!
    ],
  },

  // === MOVEMENT II: THAP TU CHINH DAM MAU (Epic, Warlike, Heroic Tragedy) ===
  // Bar 8: Dm — Monumental Crusade drops in! Full war drums, anvil & Titan horns
  {
    bass: 36.71,
    organ: [146.83, 220.0, 293.66, 349.23],
    choir: [146.83, 220.0, 293.66, 349.23],
    brass: [73.42, 110.0, 146.83],
    bell: 146.83,
    intensity: 3,
    brassPattern: 'fanfare',
    melody: [
      [0, 587.33, 3.0, 1.08], // D5
      [3, 440.0, 1.0, 0.92],  // A4
      [4, 466.16, 2.0, 0.98], // Bb4
      [6, 523.25, 2.0, 1.0],  // C5
    ],
  },
  // Bar 9: C — Heroic dark crusade stride
  {
    bass: 65.41,
    organ: [130.81, 196.0, 261.63, 329.63],
    choir: [130.81, 196.0, 261.63, 329.63],
    brass: [65.41, 98.0, 130.81],
    intensity: 3,
    brassPattern: 'march',
    melody: [
      [0, 523.25, 3.0, 1.02], // C5
      [3, 440.0, 1.0, 0.9],   // A4
      [4, 392.0, 4.0, 0.98],  // G4
    ],
  },
  // Bar 10: Bb — Tragic defiance across burning worlds
  {
    bass: 58.27,
    organ: [116.54, 174.61, 233.08, 293.66],
    choir: [116.54, 174.61, 233.08, 349.23],
    brass: [58.27, 87.31, 116.54],
    intensity: 3,
    brassPattern: 'fanfare',
    melody: [
      [0, 587.33, 2.0, 1.05], // D5
      [2, 698.46, 2.0, 1.1],  // F5 (soaring tragic peak!)
      [4, 659.25, 2.0, 1.02], // E5
      [6, 587.33, 2.0, 0.98], // D5
    ],
  },
  // Bar 11: A — Sharp dramatic war cadence + double brass stab
  {
    bass: 55.0,
    organ: [110.0, 164.81, 220.0, 277.18],
    choir: [110.0, 164.81, 220.0, 277.18],
    brass: [55.0, 82.41, 110.0, 164.81],
    intensity: 3,
    fillAtEnd: true,
    brassPattern: 'surge',
    melody: [
      [0, 554.37, 4.0, 1.05], // C#5
      [4, 440.0, 2.0, 0.94],  // A4
      [6, 466.16, 2.0, 0.98], // Bb4
    ],
  },
  // Bar 12: Gm — Relentless heavy legion march
  {
    bass: 49.0,
    organ: [146.83, 196.0, 233.08, 293.66],
    choir: [146.83, 196.0, 293.66, 392.0],
    brass: [49.0, 73.42, 98.0, 146.83],
    bell: 98.0,
    intensity: 3,
    brassPattern: 'fanfare',
    melody: [
      [0, 587.33, 2.0, 1.04], // D5
      [2, 466.16, 2.0, 0.98], // Bb4
      [4, 392.0, 2.0, 0.95],  // G4
      [6, 466.16, 2.0, 1.0],  // Bb4
    ],
  },
  // Bar 13: Dm/F — Emotional tragic climb through ash
  {
    bass: 43.65,
    organ: [146.83, 174.61, 220.0, 349.23],
    choir: [174.61, 220.0, 293.66, 349.23],
    brass: [87.31, 130.81, 174.61],
    intensity: 3,
    brassPattern: 'march',
    melody: [
      [0, 440.0, 3.0, 1.02],  // A4
      [3, 523.25, 1.0, 0.96], // C5
      [4, 587.33, 2.0, 1.06], // D5
      [6, 523.25, 2.0, 1.0],  // C5
    ],
  },
  // Bar 14: Eb — Apocalyptic Neapolitan war climax!
  {
    bass: 38.89,
    organ: [155.56, 196.0, 233.08, 311.13],
    choir: [155.56, 233.08, 311.13, 466.16],
    brass: [77.78, 116.54, 155.56],
    intensity: 3,
    brassPattern: 'surge',
    melody: [
      [0, 622.25, 3.0, 1.12], // Eb5 (apocalyptic tragic peak!)
      [3, 587.33, 1.0, 1.02], // D5
      [4, 466.16, 2.0, 1.0],  // Bb4
      [6, 392.0, 2.0, 0.96],  // G4
    ],
  },
  // Bar 15: A -> Dm — Cataclysmic bell + war timpani roll back into Bar 0!
  {
    bass: 55.0,
    organ: [110.0, 164.81, 220.0, 277.18],
    choir: [110.0, 164.81, 220.0, 329.63],
    brass: [55.0, 82.41, 110.0, 164.81],
    bell: 110.0,
    intensity: 3,
    fillAtEnd: true,
    brassPattern: 'surge',
    melody: [
      [0, 440.0, 2.0, 1.04],  // A4
      [2, 554.37, 2.0, 1.08], // C#5
      [4, 659.25, 2.5, 1.1],  // E5
      [6.5, 554.37, 1.5, 1.02], // C#5 -> resolves catastrophically into D!
    ],
  },
];

export type EffectMusicCategory =
  | 'celestial'
  | 'nature'
  | 'wealth'
  | 'cosmic'
  | 'shadow'
  | 'doomsday';

export function getEffectMusicCategory(traitId?: TraitId): EffectMusicCategory {
  switch (traitId) {
    case 'blessed':
    case 'exorcist':
    case 'sovereign':
    case 'aegis':
      return 'celestial';
    case 'orchard':
    case 'harmony':
    case 'beast_tamer':
      return 'nature';
    case 'gilded':
    case 'tycoon':
    case 'tribute':
    case 'alchemist':
      return 'wealth';
    case 'geometer':
    case 'fortune':
    case 'clockwork':
    case 'scholar':
      return 'cosmic';
    case 'ambush':
    case 'cursed':
    case 'hex666':
    case 'archfiend':
    case 'contraband':
    case 'bloodfury':
    case 'four_horsemen':
    case 'nurgle':
    case 'slaanesh':
    case 'orks':
    case 'tyranids':
      return 'shadow';
    case 'doomsday_dice':
    default:
      return 'doomsday';
  }
}

export function getBeastIdleCryMeta(
  beastId: BeastId,
  evolved: boolean,
  dragonForm: DragonEvolution | null = null
): { text: string; accentHex: string } {
  const pick = (items: string[]) => items[Math.floor(Math.random() * items.length)];
  if (beastId === 'beast_cat') {
    return evolved
      ? { text: pick(['Gừ... Custodes!', 'Khực!']), accentHex: '#FDE047' }
      : { text: pick(['Gâu cơ giới!', 'Vùu~']), accentHex: '#FBBF24' };
  }
  if (beastId === 'beast_deer') {
    return evolved
      ? { text: pick(['Thánh ca~', 'Ave Terra~']), accentHex: '#FDE68A' }
      : { text: pick(['Vù cánh~', 'Bíp~']), accentHex: '#D6D3D1' };
  }
  if (!evolved) {
    return { text: pick(['Khè lò rèn~', 'Xì hơi~']), accentHex: '#FB923C' };
  }
  if (dragonForm === 'water') {
    return { text: pick(['Vù Plasma~', 'Nạp lõi~']), accentHex: '#38BDF8' };
  }
  if (dragonForm === 'ice') {
    return { text: pick(['Ngưng đọng~', 'Rít tĩnh~']), accentHex: '#BAE6FD' };
  }
  return { text: pick(['Gầm Melta~', 'Rực cháy~']), accentHex: '#FB7185' };
}

class VaultAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmWanted: boolean = true;
  private bgmPlaying: boolean = false;
  private bgmVolume: number = 0.48;
  private sfxVolume: number = 0.8;
  private bgmMasterGain: GainNode | null = null;
  private bgmDryBus: GainNode | null = null;
  private bgmWetSend: GainNode | null = null;
  private bgmNoiseBuffer: AudioBuffer | null = null;
  private bgmSchedulerTimer: ReturnType<typeof setInterval> | null = null;
  private bgmNextStepTime: number = 0;
  private bgmCurrentStep: number = 0; // 0 .. (16 * 8 - 1) = 127 eighth-note steps
  private bgmDucked: boolean = false;
  private bgmDuckTimer: ReturnType<typeof setTimeout> | null = null;
  private bgmActiveNodes: AudioNode[] = [];
  private jackpotAudio: HTMLAudioElement | null = null;
  private jackpotStopTimer: ReturnType<typeof setTimeout> | null = null;
  private jackpotFadeInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.loadSettings();
  }

  private loadSettings() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const raw = window.localStorage.getItem(AUDIO_SETTINGS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.bgmVolume === 'number' && Number.isFinite(parsed.bgmVolume)) {
        this.bgmVolume = Math.max(0, Math.min(1, parsed.bgmVolume));
      }
      if (typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)) {
        this.sfxVolume = Math.max(0, Math.min(1, parsed.sfxVolume));
      }
      if (typeof parsed.muted === 'boolean') {
        this.muted = parsed.muted;
      }
    } catch {
      // ignore storage errors
    }
  }

  private saveSettings() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(
        AUDIO_SETTINGS_KEY,
        JSON.stringify({
          bgmVolume: Number(this.bgmVolume.toFixed(2)),
          sfxVolume: Number(this.sfxVolume.toFixed(2)),
          muted: this.muted,
        })
      );
    } catch {
      // ignore storage errors
    }
  }

  public getBgmVolume(): number {
    return this.bgmVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setBgmVolume(vol: number) {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    this.saveSettings();
    this.applyBgmGain();
    if (this.bgmVolume <= 0.001) {
      this.pauseBgm();
    } else if (this.bgmWanted && !this.muted && !this.bgmPlaying) {
      this.ensureBgmPlaying();
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this.saveSettings();
  }

  private getEffectiveBgmTarget(): number {
    const base = this.bgmVolume * 0.42; // balanced cinema headroom through master compressor
    return this.bgmDucked ? base * 0.28 : base;
  }

  private applyBgmGain() {
    if (!this.bgmMasterGain || !this.ctx) return;
    try {
      const target = this.muted ? 0.0001 : Math.max(0.0001, this.getEffectiveBgmTarget());
      const now = this.ctx.currentTime;
      this.bgmMasterGain.gain.cancelScheduledValues(now);
      this.bgmMasterGain.gain.setTargetAtTime(target, now, 0.06);
    } catch {
      // ignore gain automation errors
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.ctx.onstatechange = () => {
          if (
            this.ctx &&
            this.ctx.state === 'running' &&
            this.bgmWanted &&
            !this.muted &&
            this.bgmVolume > 0.001 &&
            !this.bgmPlaying
          ) {
            this.startBgmScheduler();
          }
        };
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          if (
            this.ctx &&
            this.ctx.state === 'running' &&
            this.bgmWanted &&
            !this.muted &&
            this.bgmVolume > 0.001 &&
            !this.bgmPlaying
          ) {
            this.startBgmScheduler();
          }
        })
        .catch(() => {});
    }
    return this.ctx;
  }

  /** Synthesize a dark stone Gothic cathedral hall impulse response (3.2s stereo decay) */
  private createCathedralImpulse(ctx: AudioContext): AudioBuffer {
    const duration = 3.2;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lpState = 0;
      let lpState2 = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Exponential decay with early cathedral stone reflections
        const decay = Math.pow(1 - t, 2.75);
        const earlyBump =
          i < rate * 0.09
            ? 0.45 + 0.55 * Math.sin((i / (rate * 0.09)) * Math.PI)
            : 1.0;
        const white = Math.random() * 2 - 1;
        // Double 1-pole dark lowpass damping so reverb feels cavernous & warm, never hissy
        lpState = lpState * 0.82 + white * 0.18;
        lpState2 = lpState2 * 0.68 + lpState * 0.32;
        data[i] = lpState2 * decay * earlyBump * (ch === 0 ? 1.0 : 0.96);
      }
    }
    return impulse;
  }

  /** Shared white-noise buffer for war drums, snare rolls, and metallic anvil clangs */
  private getBgmNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.bgmNoiseBuffer && this.bgmNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.bgmNoiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.bgmNoiseBuffer = buf;
    return buf;
  }

  /** Ensure Cathedral Mastering Chain: [Dry + Cathedral Reverb] -> Compressor -> MasterGain -> Destination */
  private ensureBgmRouting(ctx: AudioContext): { dry: GainNode; wet: GainNode } | null {
    if (this.bgmDryBus && this.bgmWetSend && this.bgmMasterGain) {
      return { dry: this.bgmDryBus, wet: this.bgmWetSend };
    }
    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(
        this.muted ? 0.0001 : Math.max(0.0001, this.getEffectiveBgmTarget()),
        ctx.currentTime
      );

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, ctx.currentTime);
      comp.knee.setValueAtTime(18, ctx.currentTime);
      comp.ratio.setValueAtTime(3.6, ctx.currentTime);
      comp.attack.setValueAtTime(0.012, ctx.currentTime);
      comp.release.setValueAtTime(0.24, ctx.currentTime);

      const dry = ctx.createGain();
      dry.gain.setValueAtTime(0.84, ctx.currentTime);

      const wetSend = ctx.createGain();
      wetSend.gain.setValueAtTime(0.56, ctx.currentTime);

      const reverb = ctx.createConvolver();
      reverb.buffer = this.createCathedralImpulse(ctx);

      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.setValueAtTime(2200, ctx.currentTime);

      dry.connect(comp);
      wetSend.connect(reverb);
      reverb.connect(wetFilter);
      wetFilter.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      this.bgmMasterGain = master;
      this.bgmDryBus = dry;
      this.bgmWetSend = wetSend;

      return { dry, wet: wetSend };
    } catch {
      return null;
    }
  }

  /** Layer 1: Great Gothic Cathedral Pipe Organ (16' Pedal + 8' Principal + 4' Mixture) */
  private triggerOrganBar(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    bar: WarSymphonyBar,
    startTime: number
  ) {
    const dur = BGM_BAR_SEC + 0.55;
    const isCrusade = bar.intensity === 3;

    // 16' Pedal Sub-Organ
    const subSaw = ctx.createOscillator();
    const subSine = ctx.createOscillator();
    const subFilter = ctx.createBiquadFilter();
    const subGain = ctx.createGain();
    subSaw.type = 'sawtooth';
    subSine.type = 'sine';
    subSaw.frequency.setValueAtTime(bar.bass, startTime);
    subSine.frequency.setValueAtTime(bar.bass, startTime);
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(isCrusade ? 195 : 145, startTime);
    subFilter.Q.setValueAtTime(1.4, startTime);

    const subPeak = isCrusade ? 0.34 : 0.28;
    subGain.gain.setValueAtTime(0.0001, startTime);
    subGain.gain.linearRampToValueAtTime(subPeak, startTime + 0.28);
    subGain.gain.setValueAtTime(subPeak * 0.9, startTime + BGM_BAR_SEC - 0.35);
    subGain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    subSaw.connect(subFilter);
    subSine.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(dry);
    subGain.connect(wet);
    subSaw.start(startTime);
    subSine.start(startTime);
    subSaw.stop(startTime + dur + 0.08);
    subSine.stop(startTime + dur + 0.08);

    // 8' & 4' Cathedral Pipes
    bar.organ.forEach((freq, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      oscA.type = 'sawtooth';
      oscB.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
      oscA.frequency.setValueAtTime(freq, startTime);
      oscB.frequency.setValueAtTime(freq * (idx === 3 ? 2.002 : 1.0032), startTime);

      filter.type = 'lowpass';
      const cutStart = isCrusade ? 390 + idx * 140 : 280 + idx * 95;
      const cutPeak = isCrusade ? 880 + idx * 210 : 540 + idx * 140;
      filter.frequency.setValueAtTime(cutStart, startTime);
      filter.frequency.linearRampToValueAtTime(cutPeak, startTime + BGM_BAR_SEC * 0.45);
      filter.frequency.exponentialRampToValueAtTime(cutStart * 0.9, startTime + dur);
      filter.Q.setValueAtTime(1.0, startTime);

      const voicePeak = (isCrusade ? 0.082 : 0.068) * (idx === 0 ? 1.15 : idx === 3 ? 0.65 : 0.92);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(voicePeak, startTime + 0.35 + idx * 0.06);
      g.gain.setValueAtTime(voicePeak * 0.88, startTime + BGM_BAR_SEC - 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(g);
      g.connect(dry);
      g.connect(wet);
      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + dur + 0.08);
      oscB.stop(startTime + dur + 0.08);
    });
  }

  /** Layer 2: Monastic Gregorian Choir ("Dies Irae" Dual-Formant Vowel Pad) */
  private triggerChoirBar(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    bar: WarSymphonyBar,
    startTime: number
  ) {
    const dur = BGM_BAR_SEC + 0.65;
    const isCrusade = bar.intensity === 3;
    const choirBus = ctx.createGain();
    choirBus.gain.setValueAtTime(1.0, startTime);

    // Dual parallel vowel formant filters: "Oo" (380Hz/780Hz) swelling toward epic "Ah" (560Hz/1120Hz)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(isCrusade ? 440 : 350, startTime);
    f1.frequency.linearRampToValueAtTime(isCrusade ? 610 : 450, startTime + BGM_BAR_SEC * 0.62);
    f1.Q.setValueAtTime(3.6, startTime);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(isCrusade ? 920 : 760, startTime);
    f2.frequency.linearRampToValueAtTime(isCrusade ? 1240 : 940, startTime + BGM_BAR_SEC * 0.62);
    f2.Q.setValueAtTime(4.2, startTime);

    const f1Gain = ctx.createGain();
    const f2Gain = ctx.createGain();
    f1Gain.gain.setValueAtTime(0.85, startTime);
    f2Gain.gain.setValueAtTime(0.42, startTime);

    choirBus.connect(f1);
    choirBus.connect(f2);
    f1.connect(f1Gain);
    f2.connect(f2Gain);
    f1Gain.connect(wet);
    f2Gain.connect(wet);
    f1Gain.connect(dry);

    bar.choir.forEach((freq, idx) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq * 0.9965, startTime);
      osc2.frequency.setValueAtTime(freq * 1.0038, startTime);

      const peak = (isCrusade ? 0.115 : 0.095) * (idx === bar.choir.length - 1 ? 0.85 : 1.0);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + 0.72 + idx * 0.08);
      g.gain.setValueAtTime(peak * 0.92, startTime + BGM_BAR_SEC - 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc1.connect(g);
      osc2.connect(g);
      g.connect(choirBus);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + dur + 0.08);
      osc2.stop(startTime + dur + 0.08);
    });
  }

  /** Layer 3: Imperial War Brass / Titan Horns (Dynamic Brassy Filter Flare) */
  private triggerWarBrass(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    freqs: number[],
    startTime: number,
    durationSec: number,
    power: number = 1.0
  ) {
    freqs.forEach((freq, idx) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq * 0.997, startTime);
      osc2.frequency.setValueAtTime(freq * 1.003, startTime);

      // Authentic horn/trombone brass flare envelope
      filter.type = 'lowpass';
      const attackFlare = Math.min(0.26, durationSec * 0.35);
      filter.frequency.setValueAtTime(190, startTime);
      filter.frequency.exponentialRampToValueAtTime(
        Math.min(1850, freq * (5.2 + power * 2.2)),
        startTime + attackFlare
      );
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(280, freq * 2.7),
        startTime + durationSec
      );
      filter.Q.setValueAtTime(2.0, startTime);

      const peak = 0.095 * power * (idx === 0 ? 1.12 : 0.86);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.11, durationSec * 0.2));
      g.gain.setValueAtTime(peak * 0.82, startTime + Math.max(0.14, durationSec * 0.72));
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.14);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      g.connect(dry);
      g.connect(wet);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + durationSec + 0.2);
      osc2.stop(startTime + durationSec + 0.2);
    });
  }

  /** Layer 4: Tragic Solo Strings / Dark Cello & Battle Violin Anthem with Vibrato */
  private triggerTragicLead(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    freq: number,
    startTime: number,
    durationSec: number,
    gainMul: number,
    isCrusade: boolean
  ) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const vibOsc = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * (isCrusade ? 1.0025 : 0.5), startTime); // octave cello body in Lament, lush unison in Crusade

    // Expressive string vibrato
    vibOsc.type = 'sine';
    vibOsc.frequency.setValueAtTime(5.1, startTime);
    vibGain.gain.setValueAtTime(0.0001, startTime);
    vibGain.gain.linearRampToValueAtTime(freq * 0.0085, startTime + Math.min(0.45, durationSec * 0.5));
    vibOsc.connect(vibGain);
    vibGain.connect(osc1.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isCrusade ? 1550 : 1080, startTime);
    filter.frequency.exponentialRampToValueAtTime(isCrusade ? 2350 : 1450, startTime + durationSec * 0.35);
    filter.frequency.exponentialRampToValueAtTime(isCrusade ? 1150 : 780, startTime + durationSec + 0.12);
    filter.Q.setValueAtTime(1.5, startTime);

    const peak = (isCrusade ? 0.095 : 0.088) * gainMul;
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.16, durationSec * 0.28));
    g.gain.setValueAtTime(peak * 0.85, startTime + Math.max(0.18, durationSec * 0.75));
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.22);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    g.connect(dry);
    g.connect(wet);

    osc1.start(startTime);
    osc2.start(startTime);
    vibOsc.start(startTime);
    osc1.stop(startTime + durationSec + 0.28);
    osc2.stop(startTime + durationSec + 0.28);
    vibOsc.stop(startTime + durationSec + 0.28);
  }

  /** Layer 5: War Timpani / Giant Taiko Drum */
  private triggerWarDrum(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    startTime: number,
    accent: number = 1.0,
    pitchHz: number = 72
  ) {
    // Deep resonant drum shell
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(pitchHz * 1.65, startTime);
    bodyOsc.frequency.exponentialRampToValueAtTime(pitchHz * 0.62, startTime + 0.16);
    bodyOsc.frequency.exponentialRampToValueAtTime(pitchHz * 0.48, startTime + 0.55);

    const bodyPeak = 0.42 * accent;
    bodyGain.gain.setValueAtTime(0.0001, startTime);
    bodyGain.gain.linearRampToValueAtTime(bodyPeak, startTime + 0.008);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.62);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(dry);
    bodyGain.connect(wet);
    bodyOsc.start(startTime);
    bodyOsc.stop(startTime + 0.68);

    // Leather mallet impact transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.getBgmNoiseBuffer(ctx);
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(280 + accent * 140, startTime);
    nFilter.Q.setValueAtTime(1.1, startTime);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, startTime);
    nGain.gain.linearRampToValueAtTime(0.22 * accent, startTime + 0.004);
    nGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);

    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(dry);
    nGain.connect(wet);
    noise.start(startTime);
    noise.stop(startTime + 0.14);
  }

  /** Layer 6: Forge World Iron Anvil / Chains Strike (Beats 2 & 4 in Crusade) */
  private triggerForgeAnvil(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    startTime: number,
    accent: number = 0.75
  ) {
    // Inharmonic iron strike partials
    const partials = [428, 631, 912, 1285];
    partials.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(f, startTime);
      const peak = (0.048 / (idx + 1)) * accent;
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.42 / (idx * 0.5 + 1));
      osc.connect(g);
      g.connect(dry);
      g.connect(wet);
      osc.start(startTime);
      osc.stop(startTime + 0.48);
    });

    // Crisp metallic snap
    const noise = ctx.createBufferSource();
    noise.buffer = this.getBgmNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2600, startTime);
    hp.Q.setValueAtTime(1.8, startTime);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, startTime);
    ng.gain.linearRampToValueAtTime(0.11 * accent, startTime + 0.003);
    ng.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.09);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(dry);
    ng.connect(wet);
    noise.start(startTime);
    noise.stop(startTime + 0.12);
  }

  /** Layer 7: Ominous Iron Cathedral Bell Toll */
  private triggerCathedralBell(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    baseFreq: number,
    startTime: number,
    accent: number = 1.0
  ) {
    // Classic dark bronze bell ratios: hum (0.5), prime (1.0), minor-3rd tierce (1.188), quint (1.5), nominal (2.0)
    const ratios = [
      { mul: 0.5, amp: 0.11, decay: 4.8, type: 'sine' as OscillatorType },
      { mul: 1.0, amp: 0.13, decay: 3.8, type: 'sine' as OscillatorType },
      { mul: 1.188, amp: 0.075, decay: 2.9, type: 'triangle' as OscillatorType },
      { mul: 1.5, amp: 0.048, decay: 2.2, type: 'sine' as OscillatorType },
      { mul: 2.0, amp: 0.055, decay: 1.7, type: 'triangle' as OscillatorType },
    ];
    ratios.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(baseFreq * p.mul, startTime);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(p.amp * accent, startTime + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + p.decay);
      osc.connect(g);
      g.connect(dry);
      g.connect(wet);
      osc.start(startTime);
      osc.stop(startTime + p.decay + 0.08);
    });
  }

  /** Schedule one 8th-note step of the 16-bar Warhammer 40K symphony */
  private scheduleSymphonyStep(
    ctx: AudioContext,
    dry: GainNode,
    wet: GainNode,
    globalStep: number,
    stepTime: number
  ) {
    const barIndex = Math.floor(globalStep / 8) % BGM_TOTAL_BARS;
    const stepInBar = globalStep % 8; // 0..7 (8 eighth notes per 4/4 bar)
    const bar = WAR_SYMPHONY_BARS[barIndex];
    const isCrusade = bar.intensity === 3;

    // 1. Bar downbeat layers: Great Organ, Gregorian Choir, Cathedral Bell, and Melody Phrase
    if (stepInBar === 0) {
      this.triggerOrganBar(ctx, dry, wet, bar, stepTime);
      this.triggerChoirBar(ctx, dry, wet, bar, stepTime);
      if (bar.bell) {
        this.triggerCathedralBell(ctx, dry, wet, bar.bell, stepTime, isCrusade ? 1.12 : 0.92);
      }
      // Schedule all melodic notes for this bar with exact fractional eighth-note timing
      for (const [offsetEighth, freq, durEighth, gainMul] of bar.melody) {
        const noteTime = stepTime + offsetEighth * BGM_EIGHTH_SEC;
        const noteDur = durEighth * BGM_EIGHTH_SEC;
        this.triggerTragicLead(ctx, dry, wet, freq, noteTime, noteDur, gainMul, isCrusade);
      }
    }

    // 2. Imperial War Brass patterns
    if (bar.brassPattern === 'swell') {
      if (stepInBar === 0) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_BAR_SEC * 0.9, 0.78);
      }
    } else if (bar.brassPattern === 'march') {
      if (stepInBar === 0) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_BEAT_SEC * 1.85, 0.95);
      } else if (stepInBar === 4) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_BEAT_SEC * 1.65, 0.92);
      }
    } else if (bar.brassPattern === 'fanfare') {
      // Iconic heroic war-horn rhythm: DUM — — da | DUM — — —
      if (stepInBar === 0) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_BEAT_SEC * 1.45, 1.15);
      } else if (stepInBar === 3) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_EIGHTH_SEC * 0.9, 0.95);
      } else if (stepInBar === 4) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_BEAT_SEC * 1.9, 1.18);
      }
    } else if (bar.brassPattern === 'surge') {
      if (stepInBar === 0) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_BEAT_SEC * 2.1, 1.02);
      } else if (stepInBar === 4) {
        this.triggerWarBrass(ctx, dry, wet, bar.brass, stepTime, BGM_BEAT_SEC * 1.85, 1.24);
      }
    }

    // 3. Relentless Martial War Drums & Forge Anvils
    if (bar.intensity === 1) {
      // Solemn cathedral funeral war-pulse
      if (stepInBar === 0) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.85, 66);
      } else if (stepInBar === 5) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.45, 76);
      } else if (stepInBar === 6 && barIndex % 2 === 1) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.62, 62);
      }
    } else if (bar.intensity === 2) {
      // Building grimdark legion march
      if (stepInBar === 0) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 1.0, 66);
      } else if (stepInBar === 2) {
        this.triggerForgeAnvil(ctx, dry, wet, stepTime, 0.42);
      } else if (stepInBar === 3) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.62, 82);
      } else if (stepInBar === 4) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.92, 68);
      } else if (stepInBar === 6) {
        this.triggerForgeAnvil(ctx, dry, wet, stepTime, 0.48);
      } else if (stepInBar === 7) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.72, 74);
      }
    } else {
      // Movement II: Full Warhammer 40K Crusade War-Drums & Forge Anvils!
      if (stepInBar === 0) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 1.2, 64);
      } else if (stepInBar === 2) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.7, 84);
        this.triggerForgeAnvil(ctx, dry, wet, stepTime, 0.78);
      } else if (stepInBar === 3) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.82, 76);
      } else if (stepInBar === 4) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 1.12, 64);
      } else if (stepInBar === 5) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.65, 86);
      } else if (stepInBar === 6) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.88, 72);
        this.triggerForgeAnvil(ctx, dry, wet, stepTime, 0.88);
      } else if (stepInBar === 7) {
        this.triggerWarDrum(ctx, dry, wet, stepTime, 0.92, 78);
      }
    }

    // 4. Thunderous 16th-note war-timpani crescendo roll on climax bars (bars 3, 7, 11, 15)
    if (bar.fillAtEnd && stepInBar === 6) {
      const sixteenth = BGM_EIGHTH_SEC / 2;
      for (let i = 0; i < 4; i++) {
        const rollTime = stepTime + i * sixteenth;
        const rollAccent = 0.62 + i * 0.18;
        this.triggerWarDrum(ctx, dry, wet, rollTime, rollAccent, 72 + i * 5);
      }
    }
  }

  private startBgmScheduler() {
    if (this.bgmPlaying || this.muted || this.bgmVolume <= 0.001) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;

    const buses = this.ensureBgmRouting(ctx);
    if (!buses) return;
    this.applyBgmGain();

    try {
      // Subtle abyssal cathedral sub-drone bed (D1 = 36.71 Hz)
      const droneOsc = ctx.createOscillator();
      const droneFilter = ctx.createBiquadFilter();
      const droneGain = ctx.createGain();
      droneOsc.type = 'triangle';
      droneOsc.frequency.setValueAtTime(36.71, ctx.currentTime);
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(95, ctx.currentTime);
      droneGain.gain.setValueAtTime(0.11, ctx.currentTime);
      droneOsc.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(buses.dry);
      droneOsc.start();
      this.bgmActiveNodes = [droneOsc, droneFilter, droneGain];

      this.bgmNextStepTime = ctx.currentTime + 0.04;
      const LOOKAHEAD_SEC = 0.2;

      const tick = () => {
        if (
          !this.ctx ||
          this.ctx.state !== 'running' ||
          this.muted ||
          this.bgmVolume <= 0.001 ||
          !this.bgmDryBus ||
          !this.bgmWetSend
        ) {
          return;
        }
        // Recover cleanly if tab was backgrounded and clock jumped ahead
        if (this.bgmNextStepTime < this.ctx.currentTime - 0.5) {
          this.bgmNextStepTime = this.ctx.currentTime + 0.05;
        }
        while (this.bgmNextStepTime < this.ctx.currentTime + LOOKAHEAD_SEC) {
          this.scheduleSymphonyStep(
            this.ctx,
            this.bgmDryBus,
            this.bgmWetSend,
            this.bgmCurrentStep,
            this.bgmNextStepTime
          );
          this.bgmCurrentStep = (this.bgmCurrentStep + 1) % (BGM_TOTAL_BARS * 8);
          this.bgmNextStepTime += BGM_EIGHTH_SEC;
        }
      };

      tick();
      this.bgmSchedulerTimer = setInterval(tick, 75);
      this.bgmPlaying = true;
    } catch {
      this.bgmPlaying = false;
    }
  }

  public ensureBgmPlaying() {
    this.bgmWanted = true;
    if (this.muted || this.bgmVolume <= 0.001) return;
    if (this.bgmPlaying && this.ctx?.state === 'running') {
      this.applyBgmGain();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      this.startBgmScheduler();
    }
    // If suspended, ensureContext() already called ctx.resume() and attached onstatechange -> startBgmScheduler()
  }

  private duckBgm(durationMs: number = 1000) {
    if (this.muted) return;
    this.bgmDucked = true;
    this.applyBgmGain();
    if (this.bgmDuckTimer !== null) {
      clearTimeout(this.bgmDuckTimer);
    }
    this.bgmDuckTimer = setTimeout(() => {
      this.bgmDucked = false;
      this.applyBgmGain();
      this.bgmDuckTimer = null;
    }, durationMs);
  }

  public pauseBgm() {
    if (this.bgmSchedulerTimer !== null) {
      clearInterval(this.bgmSchedulerTimer);
      this.bgmSchedulerTimer = null;
    }
    if (this.bgmActiveNodes.length > 0) {
      const first = this.bgmActiveNodes[0] as OscillatorNode;
      try {
        first.stop();
      } catch {
        // ignore stop errors
      }
      for (const n of this.bgmActiveNodes) {
        try {
          n.disconnect();
        } catch {
          // ignore disconnect errors
        }
      }
      this.bgmActiveNodes = [];
    }
    this.bgmPlaying = false;
  }

  public isBgmActive(): boolean {
    return (
      this.bgmPlaying &&
      this.ctx?.state === 'running' &&
      !this.muted &&
      this.bgmVolume > 0.001
    );
  }

  public stopJackpotSfx() {
    if (this.jackpotStopTimer !== null) {
      clearTimeout(this.jackpotStopTimer);
      this.jackpotStopTimer = null;
    }
    if (this.jackpotFadeInterval !== null) {
      clearInterval(this.jackpotFadeInterval);
      this.jackpotFadeInterval = null;
    }
    if (this.jackpotAudio) {
      try {
        this.jackpotAudio.pause();
        this.jackpotAudio.currentTime = 0;
      } catch {
        // ignore audio cleanup errors
      }
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.saveSettings();
    if (muted) {
      this.stopJackpotSfx();
      this.pauseBgm();
    } else if (this.bgmWanted && this.bgmVolume > 0.001) {
      this.ensureBgmPlaying();
    }
    this.applyBgmGain();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume: number = 0.16,
    delay: number = 0,
    endFreq?: number,
    sustainRatio: number = 0.35
  ) {
    if (this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scaledVol = Math.max(0.0001, volume * this.sfxVolume);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration
      );
    }
    const attackEnd = now + Math.min(0.015, duration * 0.2);
    const sustainEnd = now + Math.max(0.02, duration * sustainRatio);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, attackEnd);
    gain.gain.setValueAtTime(scaledVol * 0.85, sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /**
   * Warm filtered synth voice with optional 3-point pitch glide, filter sweep, and organic vibrato.
   * Keeps animal vocalizations and evolved bites natural, musical, and completely free of harsh buzz.
   */
  private playFilteredTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume: number = 0.12,
    delay: number = 0,
    options?: {
      midFreq?: number;
      midTimeRatio?: number;
      endFreq?: number;
      filterType?: BiquadFilterType;
      filterFreq?: number;
      filterMidFreq?: number;
      filterEndFreq?: number;
      filterQ?: number;
      vibratoRate?: number;
      vibratoDepth?: number;
      attackSec?: number;
      sustainRatio?: number;
    }
  ) {
    if (this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scaledVol = Math.max(0.0001, volume * this.sfxVolume);

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), now);

      const midRatio = options?.midTimeRatio ?? 0.42;
      if (options?.midFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, options.midFreq),
          now + duration * midRatio
        );
      }
      if (options?.endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, options.endFreq),
          now + duration
        );
      }

      let lfo: OscillatorNode | null = null;
      if (options?.vibratoRate && options?.vibratoDepth) {
        lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(options.vibratoRate, now);
        lfoGain.gain.setValueAtTime(options.vibratoDepth, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(now);
        lfo.stop(now + duration + 0.04);
      }

      const attackSec = Math.min(options?.attackSec ?? 0.022, duration * 0.42);
      const sustainRatio = options?.sustainRatio ?? 0.45;
      const attackEnd = now + Math.max(0.008, attackSec);
      const sustainEnd = Math.max(attackEnd + 0.01, now + duration * sustainRatio);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaledVol, attackEnd);
      gain.gain.linearRampToValueAtTime(scaledVol * 0.84, sustainEnd);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (typeof ctx.createBiquadFilter === 'function' && options?.filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = options.filterType ?? 'lowpass';
        filter.Q.setValueAtTime(options.filterQ ?? 1.2, now);
        filter.frequency.setValueAtTime(Math.max(40, options.filterFreq), now);
        if (options.filterMidFreq !== undefined) {
          filter.frequency.exponentialRampToValueAtTime(
            Math.max(40, options.filterMidFreq),
            now + duration * midRatio
          );
        }
        if (options.filterEndFreq !== undefined) {
          filter.frequency.exponentialRampToValueAtTime(
            Math.max(40, options.filterEndFreq),
            now + duration
          );
        }
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    } catch {
      // ignore unsupported WebAudio node errors
    }
  }

  private playNoiseBurst(
    duration: number,
    volume: number = 0.16,
    delay: number = 0,
    filterFreq: number = 900,
    filterType: BiquadFilterType = 'bandpass',
    attackSec: number = 0.01,
    filterQ: number = 1.0
  ) {
    if (this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || typeof ctx.createBuffer !== 'function') return;
    const scaledVol = Math.max(0.0001, volume * this.sfxVolume);
    try {
      const sampleRate = ctx.sampleRate || 44100;
      const frameCount = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frameCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const gain = ctx.createGain();
      const now = ctx.currentTime + delay;
      const atk = Math.min(Math.max(0.006, attackSec), duration * 0.45);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaledVol, now + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (typeof ctx.createBiquadFilter === 'function') {
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(filterFreq, now);
        filter.Q.setValueAtTime(filterQ, now);
        src.connect(filter);
        filter.connect(gain);
      } else {
        src.connect(gain);
      }

      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch {
      // ignore fallback environments without AudioBuffer
    }
  }

  public playLeverPull() {
    this.playTone(170, 0.1, 'sawtooth', 0.14, 0, 95);
    this.playTone(280, 0.08, 'triangle', 0.12, 0.05, 420);
  }

  public playReelStop(colIndex: number) {
    const baseFreq = 140 + colIndex * 24;
    this.playTone(baseFreq, 0.08, 'triangle', 0.14, 0, baseFreq * 0.72);
  }

  /** Musical harmonic pattern hit tuned by symbol group and step index */
  public playPatternHit(
    stepIndex: number,
    isBig: boolean,
    symbolId?: CoreSymbolId
  ) {
    // Cohesive C-Major Pentatonic / Lydian scale across 2 octaves
    const majorScale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const brightScale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const richScale = [329.63, 392.0, 440.0, 523.25, 659.25, 783.99, 987.77, 1174.66];

    const isTreasure = symbolId === 'seven' || symbolId === 'diamond';
    const isMedium = symbolId === 'bell' || symbolId === 'chest';
    const activeScale = isTreasure ? brightScale : isMedium ? richScale : majorScale;
    const freq = activeScale[Math.min(stepIndex, activeScale.length - 1)];

    const leadOsc: OscillatorType = isTreasure ? 'sine' : isMedium ? 'triangle' : 'triangle';
    this.playTone(freq, isBig ? 0.34 : 0.22, leadOsc, isBig ? 0.2 : 0.16, 0, undefined, 0.45);
    // Gentle fifth/octave overtone for musical richness
    this.playTone(
      freq * (isTreasure ? 2 : 1.5),
      isBig ? 0.32 : 0.2,
      'sine',
      isBig ? 0.12 : 0.08,
      0.035,
      undefined,
      0.4
    );
    if (isBig) {
      this.playTone(freq * 1.25, 0.28, 'sine', 0.1, 0.075, undefined, 0.45);
    }
  }

  /** Play attached Casino Jackpot audio (~1.5s) + radiant synth swell */
  public playJackpot() {
    this.duckBgm(1750);
    if (this.muted) return;

    let playedCustomFile = false;
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      try {
        this.stopJackpotSfx();
        if (!this.jackpotAudio) {
          const audio = new Audio(JACKPOT_SFX_PATH);
          audio.preload = 'auto';
          this.jackpotAudio = audio;
        }
        const audio = this.jackpotAudio;
        audio.currentTime = 0;
        const peakVol = Math.max(0, 0.56 * this.sfxVolume);
        if (peakVol <= 0.001) return;
        audio.volume = peakVol;
        audio.muted = false;
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
        playedCustomFile = true;

        // Smooth fade-out around 1.25s -> 1.55s so the ~1.5s jackpot burst cuts cleanly
        this.jackpotStopTimer = setTimeout(() => {
          const startFade = Date.now();
          const fadeMs = 260;
          this.jackpotFadeInterval = setInterval(() => {
            const elapsed = Date.now() - startFade;
            const ratio = Math.max(0, 1 - elapsed / fadeMs);
            if (this.jackpotAudio) {
              this.jackpotAudio.volume = peakVol * ratio;
            }
            if (ratio <= 0) {
              this.stopJackpotSfx();
            }
          }, 30);
        }, 1260);
      } catch {
        playedCustomFile = false;
      }
    }

    if (!playedCustomFile) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.36, 'triangle', 0.22, idx * 0.065);
        this.playTone(n * 0.5, 0.36, 'sine', 0.14, idx * 0.065);
      });
    }
  }

  public playCoinGain() {
    this.playTone(783.99, 0.12, 'sine', 0.13, 0, undefined, 0.4);
    this.playTone(987.77, 0.14, 'sine', 0.14, 0.055, undefined, 0.4);
    this.playTone(1318.51, 0.22, 'sine', 0.16, 0.11, undefined, 0.45);
  }

  /** Heavy tactile Red Button dome slam + plasma surge */
  public playRedButton() {
    this.duckBgm(750);
    this.playNoiseBurst(0.08, 0.22, 0, 500, 'lowpass');
    this.playTone(140, 0.14, 'square', 0.24, 0, 48);
    this.playTone(88, 0.18, 'triangle', 0.26, 0.01, 42);
    this.playTone(230, 0.28, 'sawtooth', 0.18, 0.04, 920);
    this.playTone(920, 0.18, 'triangle', 0.2, 0.16, 1380);
    this.playTone(1380, 0.24, 'sine', 0.18, 0.22);
  }

  /** Crisp ticket-register latch + rarity chime when buying a Charm */
  public playCharmBuy(rarity: Rarity = 'common') {
    this.playTone(340, 0.05, 'square', 0.13, 0, 580);
    this.playTone(720, 0.07, 'triangle', 0.15, 0.03);

    if (rarity === 'legendary') {
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.28, 'triangle', 0.18, 0.05 + idx * 0.042);
      });
    } else if (rarity === 'epic') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.22, 'triangle', 0.17, 0.05 + idx * 0.042);
      });
    } else if (rarity === 'rare') {
      this.playTone(587.33, 0.14, 'triangle', 0.16, 0.05);
      this.playTone(880, 0.18, 'sine', 0.17, 0.095);
    } else {
      this.playTone(523.25, 0.11, 'triangle', 0.15, 0.05);
      this.playTone(783.99, 0.15, 'sine', 0.16, 0.09);
    }
  }

  public playBuy() {
    this.playTone(440, 0.09, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.16, 0.055);
  }

  /**
   * Distinct, unmistakable signature audio cue for each of the 19 Traits.
   * Ducks BGM briefly so every instrument & rhythm stands out cleanly.
   */
  public playTraitActivate(traitId: TraitId) {
    this.duckBgm(1050);

    switch (traitId) {
      case 'orchard': {
        this.playTone(220, 0.08, 'sine', 0.28, 0, 720, 0.2);
        this.playTone(280, 0.08, 'sine', 0.28, 0.08, 860, 0.2);
        this.playTone(340, 0.09, 'sine', 0.28, 0.16, 980, 0.2);
        this.playNoiseBurst(0.14, 0.14, 0.05, 2400, 'highpass');
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
          this.playTone(n, 0.28, 'triangle', 0.22, 0.22 + i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'gilded': {
        [880, 1318.51, 1760, 2093].forEach((n, i) => {
          this.playTone(n, 0.55, 'sine', 0.24, i * 0.065, undefined, 0.4);
          this.playTone(n * 1.498, 0.42, 'triangle', 0.13, i * 0.065, undefined, 0.3);
        });
        this.playTone(2637, 0.45, 'sine', 0.15, 0.26);
        break;
      }
      case 'geometer': {
        this.playTone(1320, 0.18, 'square', 0.16, 0, 330, 0.3);
        this.playTone(330, 0.22, 'sawtooth', 0.18, 0.14, 1320, 0.4);
        [440, 659.25, 987.77, 1318.51].forEach((n, i) => {
          this.playTone(n, 0.22, 'square', 0.13, 0.28 + i * 0.05, undefined, 0.45);
        });
        break;
      }
      case 'fortune': {
        [0, 0.045, 0.09, 0.135].forEach((t, idx) => {
          this.playNoiseBurst(0.03, 0.2, t, 1800 + idx * 300, 'bandpass');
          this.playTone(540 + idx * 90, 0.035, 'square', 0.12, t);
        });
        [587.33, 739.99, 880, 1174.66, 1479.98, 1760].forEach((n, i) => {
          this.playTone(n, 0.34, 'sine', 0.22, 0.18 + i * 0.045, undefined, 0.5);
        });
        break;
      }
      case 'clockwork': {
        [0, 0.07, 0.13, 0.18, 0.225].forEach((t, i) => {
          this.playNoiseBurst(0.028, 0.22, t, 2600, 'highpass');
          this.playTone(340 + i * 75, 0.045, 'square', 0.18, t, 210);
        });
        this.playTone(587.33, 0.32, 'triangle', 0.25, 0.28, 880, 0.5);
        this.playTone(1174.66, 0.42, 'sine', 0.22, 0.34, undefined, 0.5);
        break;
      }
      case 'tycoon': {
        this.playNoiseBurst(0.09, 0.24, 0, 1200, 'bandpass');
        this.playTone(185, 0.11, 'square', 0.22, 0, 110);
        [1318.51, 1760, 2093, 2637.02].forEach((n, i) => {
          this.playTone(n, 0.35, 'sine', 0.22, 0.11 + i * 0.055, undefined, 0.45);
          this.playTone(n * 0.5, 0.26, 'triangle', 0.12, 0.11 + i * 0.055);
        });
        break;
      }
      case 'cursed': {
        this.playTone(82, 0.16, 'sine', 0.34, 0, 48);
        this.playTone(95, 0.22, 'sine', 0.36, 0.16, 44);
        this.playTone(110, 0.48, 'sawtooth', 0.2, 0.18, 92, 0.5);
        this.playTone(233.08, 0.42, 'sawtooth', 0.16, 0.22, 220, 0.5);
        this.playTone(329.63, 0.45, 'triangle', 0.18, 0.26);
        break;
      }
      case 'hex666': {
        this.playNoiseBurst(0.25, 0.18, 0, 400, 'lowpass');
        this.playTone(92.5, 0.52, 'sawtooth', 0.24, 0, 73.42, 0.55);
        this.playTone(185, 0.48, 'sawtooth', 0.2, 0.08, undefined, 0.5);
        this.playTone(261.63, 0.5, 'square', 0.15, 0.14);
        this.playTone(554.37, 0.48, 'sine', 0.2, 0.18);
        break;
      }
      case 'scholar': {
        this.playNoiseBurst(0.16, 0.18, 0, 3200, 'bandpass');
        [392, 493.88, 587.33, 739.99, 987.77].forEach((n, i) => {
          this.playTone(n, 0.42, 'triangle', 0.21, 0.08 + i * 0.06, undefined, 0.5);
          this.playTone(n * 0.5, 0.36, 'sine', 0.12, 0.08 + i * 0.06);
        });
        break;
      }
      case 'alchemist': {
        [0, 0.075, 0.15, 0.22].forEach((t, i) => {
          this.playTone(220 + i * 90, 0.09, 'sine', 0.26, t, 520 + i * 160, 0.25);
        });
        this.playTone(987.77, 0.42, 'triangle', 0.22, 0.28, undefined, 0.5);
        this.playTone(1479.98, 0.45, 'sine', 0.2, 0.34, undefined, 0.5);
        break;
      }
      case 'ambush': {
        this.playNoiseBurst(0.2, 0.26, 0, 4200, 'highpass');
        this.playTone(1600, 0.22, 'sawtooth', 0.18, 0.02, 420, 0.25);
        this.playTone(1864.66, 0.32, 'triangle', 0.22, 0.09, 1760, 0.4);
        this.playTone(98, 0.26, 'triangle', 0.32, 0.16, 42);
        break;
      }
      case 'harmony': {
        [261.63, 329.63, 392, 493.88, 587.33, 783.99].forEach((n, i) => {
          this.playTone(n, 0.72, 'sine', 0.16, i * 0.035, undefined, 0.55);
          this.playTone(n * 1.005, 0.65, 'triangle', 0.1, i * 0.035, undefined, 0.55);
        });
        break;
      }
      case 'tribute': {
        this.playTone(145, 0.12, 'triangle', 0.26, 0, 230);
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
          this.playTone(n, 0.36, 'triangle', 0.24, 0.09 + i * 0.07, undefined, 0.5);
          this.playTone(n * 0.5, 0.32, 'sine', 0.14, 0.09 + i * 0.07);
        });
        break;
      }
      case 'contraband': {
        this.playNoiseBurst(0.32, 0.34, 0, 320, 'lowpass');
        this.playTone(115, 0.32, 'sawtooth', 0.3, 0, 34, 0.3);
        this.playTone(392, 0.26, 'square', 0.16, 0.16, undefined, 0.45);
        this.playTone(587.33, 0.36, 'sawtooth', 0.18, 0.24, undefined, 0.5);
        break;
      }
      case 'blessed': {
        [659.25, 783.99, 987.77, 1318.51, 1567.98, 1975.53].forEach((n, i) => {
          this.playTone(n, 0.45, 'sine', 0.21, i * 0.055, undefined, 0.5);
          this.playTone(n * 0.5, 0.4, 'triangle', 0.11, i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'exorcist': {
        this.playTone(523.25, 0.65, 'sine', 0.24, 0, undefined, 0.45);
        this.playTone(1046.5, 0.65, 'sine', 0.22, 0.05, undefined, 0.45);
        this.playTone(1567.98, 0.6, 'triangle', 0.16, 0.1, undefined, 0.45);
        this.playTone(2093, 0.65, 'sine', 0.18, 0.16, undefined, 0.5);
        break;
      }
      case 'archfiend': {
        this.playNoiseBurst(0.22, 0.24, 0, 480, 'lowpass');
        this.playTone(73.42, 0.58, 'sawtooth', 0.28, 0, 58, 0.55);
        [220, 329.63, 440, 659.25].forEach((n, i) => {
          this.playTone(n, 0.48, 'sawtooth', 0.17, 0.1 + i * 0.06, undefined, 0.55);
        });
        break;
      }
      case 'sovereign': {
        this.playNoiseBurst(0.14, 0.2, 0, 1200, 'bandpass');
        [392, 523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((n, i) => {
          this.playTone(n, 0.52, 'sawtooth', 0.18, i * 0.075, undefined, 0.55);
          this.playTone(n * 0.5, 0.52, 'triangle', 0.2, i * 0.075, undefined, 0.55);
        });
        break;
      }
      case 'doomsday_dice': {
        [0, 0.05, 0.1].forEach((t, i) => {
          this.playNoiseBurst(0.035, 0.18, t, 1800 + i * 400, 'bandpass');
          this.playTone(392 + i * 110, 0.07, 'triangle', 0.16, t);
        });
        [523.25, 659.25, 987.77].forEach((n, i) => {
          this.playTone(n, 0.34, 'sine', 0.18, 0.14 + i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'aegis': {
        this.playNoiseBurst(0.1, 0.16, 0, 2200, 'bandpass');
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
          this.playTone(n, 0.38, 'triangle', 0.2, i * 0.055, undefined, 0.45);
          this.playTone(n * 1.5, 0.28, 'sine', 0.1, 0.02 + i * 0.055, undefined, 0.45);
        });
        break;
      }
      case 'bloodfury': {
        this.playNoiseBurst(0.18, 0.24, 0, 520, 'lowpass');
        this.playTone(98, 0.42, 'sawtooth', 0.24, 0, 72, 0.5);
        [246.94, 311.13, 392, 493.88].forEach((n, i) => {
          this.playTone(n, 0.36, 'sawtooth', 0.16, 0.06 + i * 0.05, undefined, 0.5);
        });
        break;
      }
      case 'four_horsemen': {
        // Galloping hoofbeats + apocalyptic war-horn fifths
        [0, 0.065, 0.115, 0.21, 0.275].forEach((t, i) => {
          this.playNoiseBurst(0.04, 0.22, t, 680 + (i % 2) * 260, 'bandpass');
        });
        [146.83, 220, 293.66, 349.23, 440].forEach((n, i) => {
          this.playTone(n, 0.42, 'sawtooth', 0.15, 0.08 + i * 0.055, undefined, 0.5);
        });
        break;
      }
      case 'beast_tamer': {
        // Playful primal chirp + ascending wild spirit chord
        this.playTone(392, 0.14, 'triangle', 0.2, 0, 587.33);
        [440, 554.37, 659.25, 880, 1108.73].forEach((n, i) => {
          this.playTone(n, 0.34, 'triangle', 0.17, 0.06 + i * 0.05, undefined, 0.45);
        });
        break;
      }
      case 'nurgle': {
        // Deep bronze plague bell toll + bubbling toxic spore bass
        this.playNoiseBurst(0.24, 0.2, 0, 380, 'lowpass');
        this.playTone(82.41, 0.55, 'sawtooth', 0.22, 0, 65.41, 0.45);
        [164.81, 196, 233.08, 329.63].forEach((n, i) => {
          this.playTone(n, 0.42, 'triangle', 0.16, 0.05 + i * 0.07, n * 0.96, 0.45);
        });
        break;
      }
      case 'slaanesh': {
        // Shimmering ecstatic sonic synth cascade + high gilded resonance
        [329.63, 415.3, 493.88, 659.25, 830.61, 987.77].forEach((n, i) => {
          this.playTone(n, 0.28, 'sawtooth', 0.13, i * 0.042, n * 1.03, 0.42);
        });
        this.playTone(1318.5, 0.36, 'sine', 0.14, 0.24, 1480, 0.5);
        break;
      }
    }
  }

  /**
   * Single unified eating SFX per spin (never stacks/repeats even when eating multiple cells).
   * Species-tailored, warm, and pleasant for both baby and evolved Thần Thú.
   */
  public playBeastBite(
    beastId: BeastId = 'beast_deer',
    evolved: boolean = false,
    dragonForm: DragonEvolution | null = null
  ) {
    if (!evolved) {
      this.duckBgm(460);
      if (beastId === 'beast_cat') {
        // Cute kitten "nyam-pop!" + soft crispy nibble + tiny happy mew
        this.playFilteredTone(450, 0.085, 'sine', 0.18, 0, {
          endFreq: 720,
          filterFreq: 1800,
          attackSec: 0.012,
        });
        this.playNoiseBurst(0.032, 0.1, 0.016, 2600, 'bandpass', 0.008, 1.4);
        this.playFilteredTone(680, 0.15, 'triangle', 0.12, 0.06, {
          midFreq: 860,
          midTimeRatio: 0.4,
          endFreq: 620,
          filterFreq: 1450,
          filterEndFreq: 1050,
          attackSec: 0.022,
        });
        return;
      }

      if (beastId === 'beast_dragon') {
        // Playful baby drake crunchy nibble + warm puff + cheerful little chirp
        this.playFilteredTone(260, 0.095, 'triangle', 0.18, 0, {
          endFreq: 420,
          filterFreq: 820,
          attackSec: 0.012,
        });
        this.playNoiseBurst(0.045, 0.12, 0.014, 1500, 'bandpass', 0.008, 1.2);
        this.playFilteredTone(460, 0.12, 'triangle', 0.13, 0.06, {
          midFreq: 640,
          midTimeRatio: 0.45,
          endFreq: 520,
          filterFreq: 1200,
          attackSec: 0.018,
        });
        return;
      }

      // Baby Deer (Hươu Con): crisp fresh fruit/leaf nibble + sweet fawn pop
      this.playFilteredTone(420, 0.08, 'sine', 0.18, 0, {
        endFreq: 660,
        filterFreq: 1650,
        attackSec: 0.012,
      });
      this.playNoiseBurst(0.036, 0.11, 0.015, 2200, 'bandpass', 0.008, 1.5);
      this.playFilteredTone(740, 0.12, 'sine', 0.14, 0.06, {
        midFreq: 940,
        midTimeRatio: 0.42,
        endFreq: 840,
        filterFreq: 1900,
        attackSec: 0.018,
      });
      return;
    }

    // Evolved Thần Thú eating SFX: distinct, dignified, and genuinely pleasant per species
    this.duckBgm(640);

    if (beastId === 'beast_deer') {
      // Bạch Lộc Trường Sinh: serene sacred forest spirit absorption — warm harp + leafy whisper + emerald chime
      this.playFilteredTone(261.63, 0.22, 'triangle', 0.16, 0, {
        endFreq: 329.63,
        filterFreq: 860,
        filterEndFreq: 620,
        attackSec: 0.018,
        sustainRatio: 0.4,
      });
      this.playNoiseBurst(0.08, 0.075, 0.01, 1550, 'bandpass', 0.022, 1.8);
      this.playFilteredTone(523.25, 0.2, 'sine', 0.14, 0.04, {
        endFreq: 659.25,
        filterFreq: 1900,
        attackSec: 0.016,
      });
      this.playTone(987.77, 0.24, 'sine', 0.095, 0.085, 1046.5, 0.4);
      return;
    }

    if (beastId === 'beast_cat') {
      // Mèo Thần Tài: crisp playful lucky-cat bite + auspicious golden shrine bell & coin clink
      this.playFilteredTone(340, 0.095, 'triangle', 0.17, 0, {
        endFreq: 540,
        filterFreq: 1250,
        attackSec: 0.012,
      });
      this.playNoiseBurst(0.045, 0.11, 0.012, 1950, 'bandpass', 0.008, 1.6);
      this.playTone(1046.5, 0.22, 'sine', 0.13, 0.045, undefined, 0.45);
      this.playTone(1567.98, 0.26, 'sine', 0.1, 0.085, undefined, 0.48);
      this.playFilteredTone(520, 0.15, 'triangle', 0.085, 0.06, {
        midFreq: 660,
        midTimeRatio: 0.42,
        endFreq: 480,
        filterFreq: 1250,
        attackSec: 0.02,
      });
      return;
    }

    // Evolved Dragons (Water / Ice / Fire)
    if (dragonForm === 'water') {
      // Thủy Long Vương: smooth oceanic wave gulp + watery bubble sweep + jade pearl chime
      this.playFilteredTone(138, 0.24, 'sine', 0.2, 0, {
        midFreq: 188,
        midTimeRatio: 0.4,
        endFreq: 118,
        filterFreq: 420,
        attackSec: 0.022,
      });
      this.playNoiseBurst(0.14, 0.1, 0.012, 760, 'bandpass', 0.025, 1.8);
      this.playFilteredTone(330, 0.15, 'sine', 0.14, 0.045, {
        endFreq: 640,
        filterFreq: 1400,
        attackSec: 0.015,
      });
      this.playTone(783.99, 0.22, 'sine', 0.09, 0.1, 880, 0.4);
      return;
    }

    if (dragonForm === 'ice') {
      // Hàn Băng Long: crisp glacial frost-crystal crunch + frosty glassy bell sparkle
      this.playFilteredTone(148, 0.18, 'triangle', 0.18, 0, {
        endFreq: 86,
        filterFreq: 380,
        attackSec: 0.012,
      });
      this.playNoiseBurst(0.075, 0.13, 0.01, 2900, 'bandpass', 0.008, 2.2);
      this.playTone(1174.66, 0.2, 'sine', 0.12, 0.04, 1046.5, 0.42);
      this.playTone(1760.0, 0.24, 'sine', 0.09, 0.08, 1567.98, 0.45);
      return;
    }

    // Viêm Ngục Long (Fire Dragon, or default evolved dragon): deep warm volcanic jaw chomp — rich, zero harsh buzz
    this.playFilteredTone(112, 0.26, 'sine', 0.22, 0, {
      endFreq: 56,
      filterFreq: 260,
      attackSec: 0.014,
      sustainRatio: 0.35,
    });
    this.playFilteredTone(158, 0.24, 'sawtooth', 0.12, 0.012, {
      midFreq: 142,
      midTimeRatio: 0.4,
      endFreq: 96,
      filterType: 'lowpass',
      filterFreq: 340,
      filterEndFreq: 210,
      filterQ: 1.4,
      vibratoRate: 17,
      vibratoDepth: 6,
      attackSec: 0.02,
    });
    this.playNoiseBurst(0.16, 0.14, 0.014, 520, 'lowpass', 0.022, 1.0);
    this.playFilteredTone(293.66, 0.16, 'triangle', 0.09, 0.07, {
      endFreq: 220,
      filterFreq: 680,
      attackSec: 0.018,
    });
  }

  /** Subtle species-matched XP absorption shimmer when eaten orbs arrive at the Beast card */
  public playBeastChomp(
    beastId: BeastId = 'beast_deer',
    evolved: boolean = false,
    dragonForm: DragonEvolution | null = null
  ) {
    if (!evolved) {
      // Gentle cute twinkling XP chime
      this.playTone(880, 0.095, 'sine', 0.11, 0, 1174.66, 0.35);
      this.playTone(1318.51, 0.13, 'sine', 0.09, 0.042, 1567.98, 0.4);
      return;
    }

    if (beastId === 'beast_deer') {
      this.playTone(587.33, 0.16, 'sine', 0.11, 0, 783.99, 0.4);
      this.playTone(1174.66, 0.2, 'sine', 0.08, 0.045, undefined, 0.45);
      return;
    }

    if (beastId === 'beast_cat') {
      this.playTone(1046.5, 0.14, 'sine', 0.11, 0, 1318.51, 0.4);
      this.playTone(1567.98, 0.18, 'sine', 0.085, 0.045, undefined, 0.45);
      return;
    }

    if (dragonForm === 'water') {
      this.playTone(440, 0.16, 'sine', 0.11, 0, 587.33, 0.4);
      this.playTone(880, 0.18, 'sine', 0.08, 0.05, 987.77, 0.4);
      return;
    }

    if (dragonForm === 'ice') {
      this.playTone(1318.51, 0.14, 'sine', 0.1, 0, 1567.98, 0.4);
      this.playTone(2093.0, 0.18, 'sine', 0.07, 0.045, undefined, 0.45);
      return;
    }

    // Fire dragon warm resonant XP absorb
    this.playFilteredTone(220, 0.18, 'triangle', 0.13, 0, {
      endFreq: 293.66,
      filterFreq: 680,
      attackSec: 0.015,
    });
    this.playTone(587.33, 0.18, 'sine', 0.09, 0.045, 659.25, 0.4);
  }

  /**
   * Gentle, pleasant ambient idle vocalization for the player's active Thần Thú.
   * Carefully volume-balanced (~0.075–0.11) to sit cozily alongside the 0.15 BGM.
   */
  public playBeastIdleCry(
    beastId: BeastId,
    evolved: boolean = false,
    dragonForm: DragonEvolution | null = null
  ) {
    if (this.muted) return;

    if (beastId === 'beast_cat') {
      if (!evolved) {
        // Adorable soft kitten "meo~ meo~" with warm vocal formant sweep
        const doubleMeow = Math.random() < 0.62;
        this.playFilteredTone(590, 0.24, 'triangle', 0.09, 0, {
          midFreq: 830,
          midTimeRatio: 0.38,
          endFreq: 510,
          filterType: 'lowpass',
          filterFreq: 1150,
          filterMidFreq: 1750,
          filterEndFreq: 880,
          filterQ: 2.0,
          vibratoRate: 6.5,
          vibratoDepth: 8,
          attackSec: 0.038,
          sustainRatio: 0.55,
        });
        this.playFilteredTone(1180, 0.2, 'sine', 0.032, 0.015, {
          midFreq: 1660,
          midTimeRatio: 0.38,
          endFreq: 1020,
          filterFreq: 2200,
          attackSec: 0.04,
        });

        if (doubleMeow) {
          this.playFilteredTone(630, 0.26, 'triangle', 0.082, 0.3, {
            midFreq: 880,
            midTimeRatio: 0.36,
            endFreq: 530,
            filterType: 'lowpass',
            filterFreq: 1200,
            filterMidFreq: 1850,
            filterEndFreq: 900,
            filterQ: 2.0,
            vibratoRate: 6.5,
            vibratoDepth: 8,
            attackSec: 0.038,
            sustainRatio: 0.52,
          });
        }
        return;
      }

      // Mèo Thần Tài: warm aristocratic "myaoo~" + delicate tiny lucky shrine bell
      this.playFilteredTone(435, 0.34, 'triangle', 0.095, 0, {
        midFreq: 625,
        midTimeRatio: 0.38,
        endFreq: 385,
        filterType: 'lowpass',
        filterFreq: 920,
        filterMidFreq: 1450,
        filterEndFreq: 760,
        filterQ: 1.9,
        vibratoRate: 5.8,
        vibratoDepth: 7,
        attackSec: 0.045,
        sustainRatio: 0.58,
      });
      this.playFilteredTone(870, 0.28, 'sine', 0.035, 0.02, {
        midFreq: 1250,
        midTimeRatio: 0.38,
        endFreq: 770,
        filterFreq: 1800,
        attackSec: 0.045,
      });
      this.playTone(1567.98, 0.22, 'sine', 0.048, 0.26, undefined, 0.45);
      return;
    }

    if (beastId === 'beast_deer') {
      if (!evolved) {
        // Sweet gentle baby fawn bleat
        this.playFilteredTone(485, 0.26, 'triangle', 0.088, 0, {
          midFreq: 615,
          midTimeRatio: 0.4,
          endFreq: 515,
          filterType: 'lowpass',
          filterFreq: 1120,
          filterMidFreq: 1480,
          filterEndFreq: 980,
          filterQ: 1.6,
          vibratoRate: 7.5,
          vibratoDepth: 11,
          attackSec: 0.035,
          sustainRatio: 0.56,
        });
        this.playFilteredTone(970, 0.2, 'sine', 0.03, 0.02, {
          midFreq: 1230,
          midTimeRatio: 0.4,
          endFreq: 1030,
          filterFreq: 1900,
          attackSec: 0.035,
        });
        return;
      }

      // Bạch Lộc Trường Sinh: serene ethereal forest stag flute-call + faint emerald chime
      this.playFilteredTone(329.63, 0.42, 'sine', 0.095, 0, {
        midFreq: 440.0,
        midTimeRatio: 0.44,
        endFreq: 392.0,
        filterType: 'lowpass',
        filterFreq: 980,
        filterEndFreq: 760,
        vibratoRate: 5.2,
        vibratoDepth: 6,
        attackSec: 0.06,
        sustainRatio: 0.62,
      });
      this.playFilteredTone(659.25, 0.36, 'triangle', 0.042, 0.03, {
        midFreq: 880.0,
        midTimeRatio: 0.44,
        endFreq: 783.99,
        filterFreq: 1350,
        attackSec: 0.06,
      });
      this.playTone(1174.66, 0.28, 'sine', 0.038, 0.28, undefined, 0.45);
      return;
    }

    // Beast Dragon
    if (!evolved) {
      // Cute playful baby dragon purr-growl + tiny warm breath puff
      this.playFilteredTone(188, 0.32, 'triangle', 0.1, 0, {
        midFreq: 235,
        midTimeRatio: 0.42,
        endFreq: 168,
        filterType: 'lowpass',
        filterFreq: 480,
        filterMidFreq: 620,
        filterEndFreq: 360,
        filterQ: 1.5,
        vibratoRate: 18,
        vibratoDepth: 9,
        attackSec: 0.045,
        sustainRatio: 0.58,
      });
      this.playFilteredTone(94, 0.3, 'sine', 0.08, 0.01, {
        midFreq: 118,
        midTimeRatio: 0.42,
        endFreq: 84,
        filterFreq: 260,
        attackSec: 0.045,
      });
      this.playNoiseBurst(0.11, 0.042, 0.22, 680, 'lowpass', 0.025, 1.0);
      return;
    }

    // Evolved Dragons: warm, smooth, resonant low dragon growl (heavily lowpass-filtered — cozy & majestic, never harsh)
    const baseFreq = dragonForm === 'ice' ? 112 : dragonForm === 'water' ? 98 : 90;
    const peakFreq = dragonForm === 'ice' ? 132 : dragonForm === 'water' ? 116 : 106;
    const endFreq = dragonForm === 'ice' ? 92 : dragonForm === 'water' ? 80 : 72;

    this.playFilteredTone(baseFreq, 0.48, 'sine', 0.11, 0, {
      midFreq: peakFreq,
      midTimeRatio: 0.38,
      endFreq,
      filterType: 'lowpass',
      filterFreq: 240,
      vibratoRate: 15,
      vibratoDepth: 4,
      attackSec: 0.065,
      sustainRatio: 0.62,
    });
    this.playFilteredTone(baseFreq * 1.5, 0.44, 'sawtooth', 0.068, 0.015, {
      midFreq: peakFreq * 1.5,
      midTimeRatio: 0.38,
      endFreq: endFreq * 1.5,
      filterType: 'lowpass',
      filterFreq: 300,
      filterMidFreq: 360,
      filterEndFreq: 210,
      filterQ: 1.4,
      vibratoRate: 16,
      vibratoDepth: 6,
      attackSec: 0.07,
      sustainRatio: 0.58,
    });

    // Subtle elemental exhale tail matching Water / Ice / Fire
    if (dragonForm === 'water') {
      this.playNoiseBurst(0.18, 0.048, 0.18, 700, 'bandpass', 0.04, 1.8);
      this.playTone(587.33, 0.22, 'sine', 0.042, 0.3, 659.25, 0.4);
    } else if (dragonForm === 'ice') {
      this.playNoiseBurst(0.15, 0.045, 0.16, 2300, 'bandpass', 0.035, 2.2);
      this.playTone(1318.51, 0.22, 'sine', 0.04, 0.28, 1174.66, 0.42);
    } else {
      // Fire Dragon warm hearth ember exhale
      this.playNoiseBurst(0.22, 0.065, 0.16, 460, 'lowpass', 0.045, 1.0);
    }
  }

  /** Signature elemental SFX when an evolved Divine Beast triggers its active grid skill */
  public playBeastSkill(kind: BeastSkillKind) {
    this.duckBgm(950);
    switch (kind) {
      case 'fire_scorch': {
        // Blazing hellfire ignition roar + crackling embers + molten burst
        this.playNoiseBurst(0.36, 0.34, 0, 520, 'lowpass');
        this.playNoiseBurst(0.18, 0.22, 0.06, 2900, 'highpass');
        this.playTone(165, 0.32, 'sawtooth', 0.24, 0, 420, 0.45);
        this.playTone(110, 0.42, 'sawtooth', 0.26, 0.12, 58, 0.4);
        this.playTone(587.33, 0.24, 'triangle', 0.16, 0.22, 880, 0.4);
        break;
      }
      case 'ice_freeze': {
        // Piercing glacial wind + crystalline shattering freeze chimes
        this.playNoiseBurst(0.28, 0.24, 0, 3600, 'highpass');
        [1567.98, 2093.0, 2637.02, 3135.96].forEach((n, idx) => {
          this.playTone(n, 0.32, 'sine', 0.16, idx * 0.045, n * 0.96, 0.45);
          this.playTone(n * 0.5, 0.26, 'triangle', 0.09, idx * 0.045);
        });
        break;
      }
      case 'water_morph': {
        // Swirling aquatic cleanse wave + shimmering droplet pop
        this.playNoiseBurst(0.26, 0.22, 0, 950, 'bandpass');
        [329.63, 440, 587.33, 880].forEach((n, idx) => {
          this.playTone(n, 0.24, 'sine', 0.17, idx * 0.045, n * 1.18, 0.4);
        });
        break;
      }
      case 'water_tidal_release': {
        // Grand crashing tsunami surge + radiant ocean chord
        this.playNoiseBurst(0.55, 0.34, 0, 620, 'lowpass');
        this.playTone(98, 0.45, 'triangle', 0.26, 0, 146.83, 0.5);
        [392, 493.88, 587.33, 783.99, 1046.5, 1318.51].forEach((n, idx) => {
          this.playTone(n, 0.42, 'sine', 0.18, 0.08 + idx * 0.045, undefined, 0.48);
        });
        break;
      }
      case 'deer_blessing': {
        // Ethereal sacred forest emerald harp cascade
        [523.25, 659.25, 783.99, 987.77, 1318.51].forEach((n, idx) => {
          this.playTone(n, 0.38, 'sine', 0.17, idx * 0.05, undefined, 0.5);
          this.playTone(n * 0.5, 0.3, 'triangle', 0.1, idx * 0.05);
        });
        break;
      }
      case 'cat_fortune': {
        // Auspicious Maneki-Neko shrine bell + cascading golden coin chimes
        [1046.5, 1318.51, 1567.98, 2093.0].forEach((n, idx) => {
          this.playTone(n, 0.34, 'sine', 0.18, idx * 0.048, undefined, 0.45);
          this.playTone(n * 1.498, 0.22, 'triangle', 0.09, idx * 0.048);
        });
        break;
      }
    }
  }

  /** Radiant evolution fanfare when a Thần Thú reaches Lv.10 and evolves */
  public playBeastEvolve() {
    this.duckBgm(1100);
    [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((n, i) => {
      this.playTone(n, 0.36, 'triangle', 0.18, i * 0.065);
      this.playTone(n * 1.5, 0.24, 'sine', 0.09, 0.02 + i * 0.065);
    });
  }

  public playShieldGain() {
    this.playTone(587.33, 0.16, 'triangle', 0.16, 0, 783.99);
    this.playTone(1174.66, 0.22, 'sine', 0.12, 0.06, 1318.51);
  }

  public playShieldBlock() {
    this.playNoiseBurst(0.08, 0.22, 0, 2400, 'bandpass');
    this.playTone(440, 0.16, 'triangle', 0.2, 0, 659.25);
    this.playTone(880, 0.22, 'sine', 0.15, 0.04, 1046.5);
  }

  public playHeal() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.playTone(n, 0.22, 'sine', 0.15, i * 0.045);
    });
  }

  public playBloodPact() {
    this.playNoiseBurst(0.09, 0.18, 0, 420, 'lowpass');
    this.playTone(146.83, 0.22, 'sawtooth', 0.18, 0, 98);
    this.playTone(220, 0.18, 'triangle', 0.13, 0.05, 164.81);
  }

  public playLevelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.18, i * 0.07);
    });
  }

  public playDeadlineClear() {
    this.duckBgm(800);
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.3, 'sine', 0.2, i * 0.08);
    });
  }

  public playBossWarning() {
    this.duckBgm(800);
    this.playTone(110, 0.34, 'sawtooth', 0.18, 0, 92);
    this.playTone(104, 0.4, 'sawtooth', 0.16, 0.24, 82);
  }

  public playGameOver() {
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((n, i) => {
      this.playTone(n, 0.32, 'triangle', 0.18, i * 0.13);
    });
  }

  public playDrySpin() {
    this.playTone(165, 0.11, 'sine', 0.08, 0, 130);
  }

  public playSixSixSix() {
    this.duckBgm(900);
    this.playTone(130.81, 0.28, 'sawtooth', 0.22, 0, 92.5);
    this.playTone(185.0, 0.28, 'sawtooth', 0.18, 0.09, 130.81);
    this.playTone(92.5, 0.46, 'sawtooth', 0.24, 0.18, 65.41);
  }

  public playSixReversed() {
    this.duckBgm(900);
    const notes = [293.66, 440, 587.33, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.32, 'sawtooth', 0.16, i * 0.055);
      this.playTone(n * 0.5, 0.32, 'triangle', 0.15, i * 0.055);
    });
  }

  public playDeityAwaken() {
    this.duckBgm(1500);
    this.playTone(98.0, 0.72, 'triangle', 0.24, 0, 82.41);
    this.playTone(146.83, 0.65, 'sawtooth', 0.11, 0.05);
    const notes = [293.66, 369.99, 440, 587.33, 659.25, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.42, 'triangle', 0.17, 0.08 + i * 0.065);
      this.playTone(n * 1.5, 0.28, 'sine', 0.08, 0.11 + i * 0.065);
    });
  }

  public playDeityTrigger() {
    this.playTone(587.33, 0.16, 'triangle', 0.13, 0, 880);
    this.playTone(880, 0.2, 'sine', 0.1, 0.055, 1174.66);
  }

  /** Distinct metallic-chime achievement unlock cue scaled by difficulty tier */
  public playAchievementUnlock(
    difficulty: 'easy' | 'medium' | 'hard' | 'very_hard' | 'nightmare',
    isTrueVictory: boolean = false
  ) {
    if (isTrueVictory) {
      this.duckBgm(2200);
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
      chord.forEach((n, i) => {
        this.playTone(n, 0.58, 'triangle', 0.16, i * 0.065);
        this.playTone(n * 1.5, 0.38, 'sine', 0.09, 0.03 + i * 0.065);
      });
      this.playTone(1567.98, 0.72, 'sine', 0.14, 0.56);
      return;
    }

    if (difficulty === 'nightmare') {
      this.duckBgm(1200);
      const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.34, 'triangle', 0.15, i * 0.055);
        this.playTone(n * 0.5, 0.32, 'sine', 0.08, i * 0.055);
      });
      return;
    }

    if (difficulty === 'very_hard') {
      this.duckBgm(800);
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.26, 'triangle', 0.14, i * 0.05);
        this.playTone(n * 2, 0.14, 'sine', 0.05, 0.02 + i * 0.05);
      });
      return;
    }

    if (difficulty === 'hard') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, 'triangle', 0.13, i * 0.055);
      });
      return;
    }

    if (difficulty === 'medium') {
      this.playTone(587.33, 0.16, 'triangle', 0.13, 0);
      this.playTone(739.99, 0.18, 'triangle', 0.13, 0.065);
      this.playTone(880.0, 0.26, 'sine', 0.12, 0.13);
      return;
    }

    // easy
    this.playTone(523.25, 0.14, 'sine', 0.13, 0);
    this.playTone(783.99, 0.22, 'triangle', 0.13, 0.075);
  }

  /** Anticipation pre-glow cue when a slot effect begins charging */
  public playEffectCharge(category: EffectMusicCategory, stepIndex: number = 0) {
    const transpose = Math.pow(1.059463, Math.min(stepIndex * 2, 7));
    switch (category) {
      case 'celestial':
        this.playTone(523.25 * transpose, 0.18, 'sine', 0.11, 0, 659.25 * transpose);
        break;
      case 'nature':
        this.playTone(392.0 * transpose, 0.16, 'triangle', 0.12, 0, 493.88 * transpose);
        break;
      case 'wealth':
        this.playTone(587.33 * transpose, 0.16, 'sine', 0.12, 0, 783.99 * transpose);
        break;
      case 'cosmic':
        this.playTone(440.0 * transpose, 0.16, 'triangle', 0.11, 0, 659.25 * transpose);
        break;
      case 'shadow':
        this.playTone(220.0 * transpose, 0.18, 'sawtooth', 0.09, 0, 293.66 * transpose);
        break;
      case 'doomsday':
        this.playNoiseBurst(0.035, 0.12, 0, 1750, 'bandpass');
        this.playTone(392.0 * transpose, 0.14, 'triangle', 0.11, 0.02, 523.25 * transpose);
        break;
    }
  }

  /** Musical rhythmic motif tailored per slot-effect category */
  public playRhythmicEffect(category: EffectMusicCategory, stepIndex: number = 0) {
    this.duckBgm(850);
    const stepShift = Math.pow(1.059463, (stepIndex % 4) * 2);

    switch (category) {
      case 'celestial': {
        // Ascending crystal harp triad + luminous high bell (Seraphiel / Michaelis / Imperator)
        [659.25, 783.99, 987.77, 1318.51].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.36, 'sine', 0.17, idx * 0.05, undefined, 0.45);
          this.playTone(f * 0.5, 0.28, 'triangle', 0.09, idx * 0.05, undefined, 0.4);
        });
        break;
      }
      case 'nature': {
        // Warm wooden marimba pentatonic arpeggio (Sylvanis / Orpheus)
        [392.0, 493.88, 587.33, 783.99].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.3, 'triangle', 0.18, idx * 0.055, undefined, 0.42);
          this.playTone(f * 1.5, 0.22, 'sine', 0.08, idx * 0.055 + 0.02);
        });
        break;
      }
      case 'wealth': {
        // Treasury chime & bright gold bell cascade (Midas / Plutus / Caishen / Hermes)
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.32, 'sine', 0.16, idx * 0.045, undefined, 0.4);
          this.playTone(f * 1.498, 0.2, 'triangle', 0.07, idx * 0.045);
        });
        break;
      }
      case 'cosmic': {
        // Quantized melodic synth + geometric sparkle (Euclidon / Thoth / Chronos / Tyche)
        [440.0, 554.37, 659.25, 880.0].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.26, 'triangle', 0.16, idx * 0.05, undefined, 0.45);
          this.playTone(f * 2, 0.2, 'sine', 0.07, idx * 0.05 + 0.02);
        });
        break;
      }
      case 'shadow': {
        // Crisp resonant slash chord resolving to clear musical fifth (Nyx / Baal / Abaddon / Lucifer / Kraken)
        this.playNoiseBurst(0.08, 0.14, 0, 3200, 'highpass');
        [293.66, 349.23, 440.0, 587.33].forEach((n, idx) => {
          const f = n * stepShift;
          this.playTone(f, 0.32, 'triangle', 0.16, idx * 0.045, undefined, 0.45);
          this.playTone(f * 0.5, 0.28, 'sawtooth', 0.08, idx * 0.045, undefined, 0.35);
        });
        break;
      }
      case 'doomsday': {
        // Playful rhythmic D6 percussive roll into harmonic cosmic chord (Azathoth / Doomsday Dice)
        [0, 0.05, 0.1].forEach((t, idx) => {
          this.playNoiseBurst(0.03, 0.15, t, 1900 + idx * 350, 'bandpass');
          this.playTone((440 + idx * 90) * stepShift, 0.055, 'triangle', 0.12, t);
        });
        [523.25, 659.25, 987.77, 1318.51].forEach((n, idx) => {
          this.playTone(n * stepShift, 0.32, 'sine', 0.15, 0.13 + idx * 0.045, undefined, 0.45);
        });
        break;
      }
    }
  }

  public playDiceRoll() {
    this.playRhythmicEffect('doomsday', 0);
  }

  /** Resume/unlock WebAudio context on first user gesture if browser started suspended */
  public unlockAudio() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running' && this.bgmWanted && !this.muted && this.bgmVolume > 0.001) {
      this.ensureBgmPlaying();
    }
  }

  /** Heavy forged-iron anvil clang + metallic power-armor slam for each falling Warhammer 40K title letter */
  public playTitleLetterDrop(letterIndex: number = 0): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const is40kLetter = letterIndex >= 9;
    // Slightly ascending forged-steel pitches across "Thánh Cơ", dropping heavier & darker on "40K"
    const steelBases = [
      305, 330, 352, 378, 405, // Thánh
      365,                     // (space fallback)
      340, 392,                // Cơ
      370,                     // (space fallback)
      268, 242, 218,           // 4, 0, K (heavier iron plates)
    ];
    const baseFreq = steelBases[Math.max(0, Math.min(steelBases.length - 1, letterIndex))];

    // 1. Heavy cast-iron sub-impact slam
    this.playTone(is40kLetter ? 102 : 122, is40kLetter ? 0.16 : 0.12, 'triangle', is40kLetter ? 0.24 : 0.2, 0, 36, 0.24);

    // 2. Sharp hammer-on-steel spark transient
    this.playNoiseBurst(0.055, is40kLetter ? 0.26 : 0.22, 0, is40kLetter ? 2700 : 3550, 'bandpass');
    this.playNoiseBurst(0.025, 0.16, 0, 5200, 'highpass');

    // 3. Inharmonic forged-metal anvil partials (authentic steel clang!)
    const metalPartials: ReadonlyArray<{ mul: number; amp: number; dur: number; type: OscillatorType }> = [
      { mul: 1.0, amp: 0.13, dur: 0.34, type: 'triangle' },
      { mul: 1.48, amp: 0.095, dur: 0.26, type: 'square' },
      { mul: 2.17, amp: 0.075, dur: 0.2, type: 'sine' },
      { mul: 2.94, amp: 0.055, dur: 0.15, type: 'triangle' },
      { mul: 3.88, amp: 0.04, dur: 0.11, type: 'sine' },
    ];
    for (const p of metalPartials) {
      this.playTone(baseFreq * p.mul, p.dur, p.type, p.amp, 0.002, baseFreq * p.mul * 0.992, 0.22);
    }

    // Extra ominous metallic grind on "4", "0", "K"
    if (is40kLetter) {
      this.playTone(baseFreq * 0.5, 0.24, 'sawtooth', 0.09, 0.004, baseFreq * 0.46, 0.25);
    }

    return true;
  }

  /** Warhammer 40K metallic blade-glint sweep + solemn brass resonance when light sweeps left-to-right */
  public playTitleCompleteShimmer(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    // Sweeping forged-gold light shimmer whoosh
    this.playNoiseBurst(0.45, 0.14, 0, 1400, 'bandpass');
    this.playNoiseBurst(0.38, 0.16, 0.14, 2900, 'bandpass');
    this.playNoiseBurst(0.32, 0.12, 0.28, 4600, 'highpass');

    // Metallic cathedral steel harmonics ascending left-to-right
    [293.66, 440.0, 587.33, 880.0, 1174.66].forEach((freq, idx) => {
      this.playTone(freq, 0.55, 'triangle', 0.085, idx * 0.055, freq * 1.006, 0.38);
      this.playTone(freq * 1.48, 0.28, 'sine', 0.038, idx * 0.055 + 0.01, undefined, 0.25);
    });
    // Solemn Imperial brass pedal foundation (D2 + A2)
    this.playTone(73.42, 0.95, 'sawtooth', 0.1, 0, undefined, 0.45);
    this.playTone(110.0, 0.85, 'sawtooth', 0.075, 0.04, undefined, 0.42);
    return true;
  }

  /** Ominous Warp-rift crack + Chaos metallic distortion when "40K" corrupts at the end of the sweep */
  public playTitleChaosCorrupt(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    // 1. Metallic fracture & sub-bass Warp tear
    this.playTone(196, 0.48, 'sawtooth', 0.22, 0, 42, 0.35);
    this.playTone(110, 0.72, 'sawtooth', 0.15, 0.02, 55, 0.45);

    // 2. Jagged Warp lightning static crackle
    this.playNoiseBurst(0.22, 0.22, 0, 1850, 'bandpass');
    this.playNoiseBurst(0.16, 0.18, 0.06, 4200, 'highpass');
    this.playNoiseBurst(0.14, 0.14, 0.16, 2600, 'bandpass');

    // 3. Dissonant Chaos tritone (D4 + G#4 + Eb4) eerie corrupted metal ring
    const chaosNotes = [293.66, 311.13, 415.3, 622.25];
    chaosNotes.forEach((freq, idx) => {
      this.playTone(freq, 0.75, 'sawtooth', 0.068, idx * 0.022, freq * 0.965, 0.36);
    });
    return true;
  }

  /** Punchy rapid-fire Warhammer 40K Bolter crack + subtle Warp deflection ping (Title Screen cameo) */
  public playBolterShot(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;
    // Deep rocket-propelled Bolter thump
    this.playTone(155, 0.085, 'triangle', 0.13, 0, 46, 0.2);
    // Sharp metallic breech snap & propellant crack
    this.playNoiseBurst(0.045, 0.15, 0, 1850, 'bandpass');
    this.playNoiseBurst(0.025, 0.09, 0.01, 4200, 'highpass');
    // Tiny mocking Warp-shield ricochet ping right after impact
    this.playTone(680 + Math.random() * 220, 0.07, 'sine', 0.04, 0.055, 420, 0.2);
    return true;
  }

  /** Heavy ceramite power-armor boot step */
  public playMarineFootstep(quiet: boolean = false): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;
    const vol = quiet ? 0.055 : 0.085;
    this.playTone(84, 0.07, 'triangle', vol, 0, 38, 0.2);
    this.playNoiseBurst(0.03, vol * 0.7, 0, 720, 'lowpass');
    return true;
  }

  /** Exasperated vox-helmet sigh when the Space Marine gives up shooting 40K */
  public playMarineSigh(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;
    // Soft descending vox-filtered sigh
    this.playNoiseBurst(0.42, 0.065, 0, 920, 'bandpass');
    this.playTone(230, 0.38, 'triangle', 0.05, 0.03, 138, 0.3);
    return true;
  }

  /** Unmistakable visceral impact + metallic alarm chime when losing HP */
  public playHpDamage(lethal: boolean = false) {
    this.duckBgm(lethal ? 1500 : 950);
    // Heavy low sub-bass thump
    this.playTone(115, lethal ? 0.55 : 0.34, 'sawtooth', 0.28, 0, lethal ? 38 : 48);
    // Crisp high impact transient crack
    this.playNoiseBurst(lethal ? 0.24 : 0.14, 0.24, 0.01, 1450, 'bandpass');
    // Sharp dissonant downward warning tones
    this.playTone(392, 0.18, 'square', 0.14, 0.03, 220);
    this.playTone(277.18, 0.24, 'sawtooth', 0.16, 0.11, 146.83);
    if (lethal) {
      this.playTone(146.83, 0.65, 'sawtooth', 0.22, 0.22, 65.41);
    }
  }
}

export const audioEngine = new VaultAudioEngine();
