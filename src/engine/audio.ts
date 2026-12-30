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
    case 'knights':
    case 'deathwatch':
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
      ? { text: pick(['GẦM CUSTODES!', 'VỆ THẦN!', 'AURAMITE!']), accentHex: '#FDE047' }
      : { text: pick(['GẦM CƠ GIỚI!', 'TRUY NÃ!', 'KHỰC!']), accentHex: '#FBBF24' };
  }
  if (beastId === 'beast_deer') {
    return evolved
      ? { text: pick(['AVE TERRA!', 'THÁNH CA!', 'THIÊN QUÂN!']), accentHex: '#FDE68A' }
      : { text: pick(['VÙ CÁNH~', 'BÍP... AVE!', 'PHÙ HỘ!']), accentHex: '#D6D3D1' };
  }
  if (!evolved) {
    return { text: pick(['KHÈ LÒ RÈN!', 'PHỤT HƠI!', 'NOCTURNE!']), accentHex: '#FB923C' };
  }
  if (dragonForm === 'water') {
    return { text: pick(['NẠP PLASMA!', 'VÙ ION!', 'QUÁ TẢI!']), accentHex: '#38BDF8' };
  }
  if (dragonForm === 'ice') {
    return { text: pick(['NGƯNG ĐỌNG!', 'RÍT HƯ KHÔNG!', 'ĐÓNG BĂNG!']), accentHex: '#BAE6FD' };
  }
  return { text: pick(['GẦM MELTA!', 'THIÊU RỤI!', 'HỎA NGỤC!']), accentHex: '#FB7185' };
}

class VaultAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmWanted: boolean = true;
  private bgmPlaying: boolean = false;
  private bgmVolume: number = 0.48;
  private sfxVolume: number = 0.8;
  private lastHoverSfxAt: number = 0;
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
  private sfxReverbSend: GainNode | null = null;
  private reelSpinTimer: ReturnType<typeof setInterval> | null = null;
  private reelSpinWatchdog: ReturnType<typeof setTimeout> | null = null;
  private reelSpinStep: number = 0;
  private reelSpinRemainingCols: number = 5;
  private reelSpinDroneGain: GainNode | null = null;
  private reelSpinDroneNodes: AudioNode[] = [];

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
      this.stopReelSpinLoop();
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

  /** Shared dark Gothic stone cathedral reverb send for sacred slot mechanics */
  private getSfxCathedralSend(ctx: AudioContext): GainNode | null {
    if (this.sfxReverbSend) return this.sfxReverbSend;
    try {
      const send = ctx.createGain();
      send.gain.setValueAtTime(0.46, ctx.currentTime);

      const convolver = ctx.createConvolver();
      // Compact 1.85s stone vault tail so slot bells & chants stay crisp during fast spins
      const duration = 1.85;
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
          const t = i / length;
          const decay = Math.pow(1 - t, 2.9);
          const white = Math.random() * 2 - 1;
          lp = lp * 0.76 + white * 0.24;
          data[i] = lp * decay * (ch === 0 ? 1.0 : 0.94);
        }
      }
      convolver.buffer = impulse;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(240, ctx.currentTime);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3200, ctx.currentTime);

      send.connect(convolver);
      convolver.connect(hp);
      hp.connect(lp);
      lp.connect(ctx.destination);

      this.sfxReverbSend = send;
      return send;
    } catch {
      return null;
    }
  }

  /** Synthesize a resonant bronze cathedral sanctuary bell partial cluster */
  private playSacredBellNote(
    freq: number,
    duration: number,
    volume: number,
    delay: number = 0,
    wetMix: number = 0.52
  ) {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scaled = Math.max(0.0001, volume * this.sfxVolume);
    try {
      const now = ctx.currentTime + delay;
      const wetSend = this.getSfxCathedralSend(ctx);
      // Authentic bell partials: fundamental, octave, and minor-tenth/metallic 2.756x shimmer
      const partials: ReadonlyArray<readonly [number, number, number]> = [
        [1.0, 1.0, 1.0],
        [2.0, 0.34, 0.72],
        [2.756, 0.14, 0.45],
      ];

      partials.forEach(([ratio, ampMul, durMul]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = ratio === 1.0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq * ratio, now);

        const peak = Math.max(0.0001, scaled * ampMul);
        const pDur = Math.max(0.05, duration * durMul);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.007);
        g.gain.exponentialRampToValueAtTime(0.0001, now + pDur);

        osc.connect(g);
        g.connect(ctx.destination);
        if (wetSend && wetMix > 0) {
          const wetTap = ctx.createGain();
          wetTap.gain.setValueAtTime(wetMix, now);
          g.connect(wetTap);
          wetTap.connect(wetSend);
        }
        osc.start(now);
        osc.stop(now + pDur + 0.03);
      });
    } catch {
      // ignore WebAudio errors
    }
  }

  /** Crisp brass gear-tooth click played as the player physically drags the reliquary lever down */
  public playLeverRatchet(notchIndex: number = 0) {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const pitch = 780 + Math.min(4, Math.max(0, notchIndex)) * 115;
    this.playNoiseBurst(0.022, 0.11, 0, 1550 + notchIndex * 220, 'bandpass', 0.003, 2.8);
    this.playTone(pitch, 0.042, 'triangle', 0.075, 0, pitch * 0.76, 0.25);
  }

  /** Heavy Gothic mechanical lever throw + bronze censer shimmer + liturgical pipe breath */
  public playLeverPull() {
    if (this.muted || this.sfxVolume <= 0.001) return;
    // 1. Rapid forged-brass gear ratchet engagement (3 teeth)
    this.playNoiseBurst(0.02, 0.11, 0, 1650, 'bandpass', 0.003, 2.5);
    this.playNoiseBurst(0.02, 0.12, 0.024, 1950, 'bandpass', 0.003, 2.6);
    this.playNoiseBurst(0.024, 0.14, 0.048, 2250, 'bandpass', 0.003, 2.8);

    // 2. Heavy iron cabinet clunk + coiled spring latch snap
    this.playTone(152, 0.11, 'sawtooth', 0.15, 0.015, 56, 0.35);
    this.playTone(96, 0.13, 'sine', 0.18, 0.018, 44, 0.35);
    this.playTone(340, 0.095, 'triangle', 0.11, 0.06, 520, 0.35);

    // 3. Sacred censer bronze chain glint & solemn cathedral D2/A2 organ-pipe breath
    this.playSacredBellNote(587.33, 0.28, 0.065, 0.045, 0.65); // D5 bronze glint
    const ctx = this.ensureContext();
    if (ctx) {
      try {
        const now = ctx.currentTime + 0.03;
        const wetSend = this.getSfxCathedralSend(ctx);
        const vol = Math.max(0.0001, 0.055 * this.sfxVolume);
        [146.83, 220.0].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(idx === 0 ? 440 : 620, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(vol * (idx === 0 ? 1 : 0.72), now + 0.07);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
          osc.connect(filter);
          filter.connect(g);
          g.connect(ctx.destination);
          if (wetSend) {
            g.connect(wetSend);
          }
          osc.start(now);
          osc.stop(now + 0.4);
        });
      } catch {
        // ignore
      }
    }
  }

  /** Continuous Sacred Slot Machine reel movement loop: mechanical pawl ticks + monastic cathedral organ/carillon */
  public startReelSpinLoop(speedMode: 'normal' | 'fast' | 'turbo' = 'normal') {
    this.stopReelSpinLoop();
    if (this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.reelSpinStep = 0;
    this.reelSpinRemainingCols = 5;

    // 1. Subtle continuous mechanical drum whir + monastic cathedral choir/organ breath bed
    try {
      const now = ctx.currentTime;
      const wetSend = this.getSfxCathedralSend(ctx);
      const bedGain = ctx.createGain();
      const targetBed = Math.max(0.0001, 0.048 * this.sfxVolume);
      bedGain.gain.setValueAtTime(0.0001, now);
      bedGain.gain.linearRampToValueAtTime(targetBed, now + 0.065);
      bedGain.connect(ctx.destination);
      if (wetSend) {
        const wetBed = ctx.createGain();
        wetBed.gain.setValueAtTime(0.55, now);
        bedGain.connect(wetBed);
        wetBed.connect(wetSend);
      }
      this.reelSpinDroneGain = bedGain;

      const createdNodes: AudioNode[] = [];
      // Low mechanical drum motor hum
      const motorOsc = ctx.createOscillator();
      const motorGain = ctx.createGain();
      motorOsc.type = 'triangle';
      motorOsc.frequency.setValueAtTime(speedMode === 'turbo' ? 92 : speedMode === 'fast' ? 80 : 68, now);
      motorGain.gain.setValueAtTime(0.52, now);
      motorOsc.connect(motorGain);
      motorGain.connect(bedGain);
      motorOsc.start(now);
      createdNodes.push(motorOsc);

      // Soft rolling drum air friction (looped noise through low bandpass)
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.getBgmNoiseBuffer(ctx);
      noiseSrc.loop = true;
      const noiseBp = ctx.createBiquadFilter();
      noiseBp.type = 'bandpass';
      noiseBp.frequency.setValueAtTime(290, now);
      noiseBp.Q.setValueAtTime(1.8, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.42, now);
      noiseSrc.connect(noiseBp);
      noiseBp.connect(noiseGain);
      noiseGain.connect(bedGain);
      noiseSrc.start(now);
      createdNodes.push(noiseSrc);

      // Ethereal Gregorian monastic vowel drone (D3 + A3 through cathedral choir formant ~640Hz)
      [146.83, 220.0].forEach((freq, i) => {
        const choirOsc = ctx.createOscillator();
        const formant = ctx.createBiquadFilter();
        const choirG = ctx.createGain();
        choirOsc.type = 'sawtooth';
        choirOsc.frequency.setValueAtTime(freq, now);
        choirOsc.detune.setValueAtTime(i === 0 ? -4 : 5, now);
        formant.type = 'bandpass';
        formant.frequency.setValueAtTime(i === 0 ? 580 : 760, now);
        formant.Q.setValueAtTime(3.2, now);
        choirG.gain.setValueAtTime(i === 0 ? 0.55 : 0.42, now);
        choirOsc.connect(formant);
        formant.connect(choirG);
        choirG.connect(bedGain);
        choirOsc.start(now);
        createdNodes.push(choirOsc);
      });

      this.reelSpinDroneNodes = createdNodes;
    } catch {
      // ignore drone setup errors
    }

    // 2. Rhythmic slot-machine pawl clicks + delicate liturgical D-Minor carillon chime steps
    const intervalMs = speedMode === 'turbo' ? 34 : speedMode === 'fast' ? 46 : 60;
    const sacredArp = [587.33, 698.46, 880.0, 783.99, 659.25, 880.0, 1046.5, 880.0]; // D5 F5 A5 G5 E5 A5 C6 A5
    const chimeEvery = speedMode === 'turbo' ? 3 : 2;

    const fireSpinTick = () => {
      if (this.muted || this.sfxVolume <= 0.001) {
        this.stopReelSpinLoop();
        return;
      }
      const step = this.reelSpinStep++;
      const colsRatio = Math.max(0.32, this.reelSpinRemainingCols / 5);

      // Authentic mechanical slot-reel pawl click-clack (alternating tooth resonance)
      const isEven = step % 2 === 0;
      const clickFreq = (isEven ? 1820 : 2280) + (this.reelSpinRemainingCols - 3) * 90;
      this.playNoiseBurst(
        0.015,
        (isEven ? 0.088 : 0.072) * colsRatio,
        0,
        clickFreq,
        'bandpass',
        0.0025,
        3.2
      );
      // Warm wooden/brass reel drum tooth body
      const bodyFreq = (isEven ? 310 : 275) + this.reelSpinRemainingCols * 14;
      this.playTone(bodyFreq, 0.026, 'triangle', 0.056 * colsRatio, 0, bodyFreq * 0.62, 0.25);

      // Religious / cathedral carillon chime accent every 2-3 mechanical clicks
      if (step % chimeEvery === 0) {
        const noteIdx = Math.floor(step / chimeEvery) % sacredArp.length;
        const chimeFreq = sacredArp[noteIdx];
        this.playSacredBellNote(
          chimeFreq,
          speedMode === 'turbo' ? 0.14 : 0.22,
          0.032 * colsRatio,
          0,
          0.62
        );
      }
    };

    fireSpinTick();
    this.reelSpinTimer = setInterval(fireSpinTick, intervalMs);
    // Safety watchdog so spin audio can never hang if a timer is interrupted
    this.reelSpinWatchdog = setTimeout(() => {
      this.stopReelSpinLoop();
    }, 2600);
  }

  /** Smoothly thin mechanical reel click density as each column locks into place */
  public updateReelSpinRemaining(remainingCols: number) {
    this.reelSpinRemainingCols = Math.max(0, Math.min(5, remainingCols));
    if (this.reelSpinRemainingCols <= 0) {
      this.stopReelSpinLoop();
      return;
    }
    if (this.reelSpinDroneGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        const nextLevel = Math.max(0.0001, 0.048 * this.sfxVolume * (0.35 + (this.reelSpinRemainingCols / 5) * 0.65));
        this.reelSpinDroneGain.gain.cancelScheduledValues(now);
        this.reelSpinDroneGain.gain.setTargetAtTime(nextLevel, now, 0.04);
      } catch {
        // ignore
      }
    }
  }

  /** Cleanly release continuous spinning reel audio & monastic cathedral breath */
  public stopReelSpinLoop() {
    if (this.reelSpinTimer !== null) {
      clearInterval(this.reelSpinTimer);
      this.reelSpinTimer = null;
    }
    if (this.reelSpinWatchdog !== null) {
      clearTimeout(this.reelSpinWatchdog);
      this.reelSpinWatchdog = null;
    }
    const droneGain = this.reelSpinDroneGain;
    const nodes = this.reelSpinDroneNodes;
    this.reelSpinDroneGain = null;
    this.reelSpinDroneNodes = [];

    if (droneGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        droneGain.gain.cancelScheduledValues(now);
        droneGain.gain.setValueAtTime(Math.max(0.0001, droneGain.gain.value), now);
        droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        window.setTimeout(() => {
          nodes.forEach((n) => {
            try {
              (n as OscillatorNode).stop?.();
            } catch {
              // already stopped
            }
            try {
              n.disconnect();
            } catch {
              // ignore
            }
          });
          try {
            droneGain.disconnect();
          } catch {
            // ignore
          }
        }, 120);
      } catch {
        // ignore cleanup errors
      }
    } else if (nodes.length > 0) {
      nodes.forEach((n) => {
        try {
          (n as OscillatorNode).stop?.();
          n.disconnect();
        } catch {
          // ignore
        }
      });
    }
  }

  /** Heavy mechanical slot-drum THUNK + brass latch CLICK + ascending bronze sanctuary bell */
  public playReelStop(colIndex: number) {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const clampedCol = Math.max(0, Math.min(4, colIndex));

    // 1. Heavy physical slot-drum stop thud + crisp mechanical latch click
    const thudStart = 122 + clampedCol * 11;
    this.playTone(thudStart, 0.095, 'sine', 0.2, 0, 46, 0.3);
    this.playTone(thudStart * 1.45, 0.06, 'triangle', 0.12, 0, thudStart * 0.65, 0.25);
    this.playNoiseBurst(0.024, 0.13, 0, 1420 + clampedCol * 165, 'bandpass', 0.0025, 2.4);

    // 2. Ascending D-Minor liturgical sanctuary bell cadence across the 5 reels (D4 -> F4 -> A4 -> C5 -> D5)
    const sanctuaryScale = [293.66, 349.23, 440.0, 523.25, 587.33];
    const bellFreq = sanctuaryScale[clampedCol];
    const isFinalCol = clampedCol === 4;
    this.playSacredBellNote(
      bellFreq,
      isFinalCol ? 0.56 : 0.34,
      isFinalCol ? 0.115 : 0.085,
      0.006,
      0.56
    );
    // Final reel locks with a solemn cathedral fifth shimmer (A5)
    if (isFinalCol) {
      this.playSacredBellNote(880.0, 0.62, 0.055, 0.032, 0.68);
    }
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
  public playCharmBuy(rarity: Rarity = 'common', isHpPact: boolean = false) {
    if (this.muted) return;
    // Tactile Imperial wax-seal requisition stamp thump
    this.playNoiseBurst(0.045, 0.085, 0, 2600, 'bandpass');
    this.playTone(160, 0.085, 'triangle', 0.14, 0, 72);
    this.playTone(340, 0.055, 'square', 0.11, 0.012, 580);
    this.playTone(720, 0.075, 'triangle', 0.14, 0.035);

    if (isHpPact) {
      // Deep crimson blood-oath resonance
      this.playTone(118, 0.24, 'sawtooth', 0.1, 0.02, 82, 0.35);
    }

    if (rarity === 'legendary') {
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.32, 'triangle', 0.17, 0.05 + idx * 0.042);
        this.playTone(n * 2, 0.18, 'sine', 0.055, 0.065 + idx * 0.042);
      });
    } else if (rarity === 'epic') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.25, 'triangle', 0.16, 0.05 + idx * 0.042);
        this.playTone(n * 1.5, 0.14, 'sine', 0.045, 0.065 + idx * 0.042);
      });
    } else if (rarity === 'rare') {
      this.playTone(587.33, 0.16, 'triangle', 0.15, 0.05);
      this.playTone(880, 0.2, 'sine', 0.16, 0.095);
      this.playTone(1174.66, 0.15, 'sine', 0.065, 0.13);
    } else {
      this.playTone(523.25, 0.12, 'triangle', 0.14, 0.05);
      this.playTone(783.99, 0.16, 'sine', 0.15, 0.09);
    }
  }

  public playBuy() {
    this.playTone(440, 0.09, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.16, 0.055);
  }

  /** Soft warm brass micro-tick on UI hover (95ms cooldown throttled so scanning feels gentle) */
  public playUiHover() {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const now = performance.now();
    if (now - this.lastHoverSfxAt < 95) return;
    this.lastHoverSfxAt = now;
    // Only play if AudioContext is already initialized & running (never force-resume on hover)
    if (!this.ctx || this.ctx.state !== 'running') return;
    this.playNoiseBurst(0.012, 0.018, 0, 2600, 'bandpass', 0.002, 2.2);
    this.playTone(920, 0.024, 'sine', 0.014, 0, 1080, 0);
  }

  /** Crisp soft mechanical brass switch detent click for UI toggles and secondary buttons */
  public playUiClick() {
    if (this.muted || this.sfxVolume <= 0.001) return;
    this.playNoiseBurst(0.016, 0.038, 0, 1950, 'bandpass', 0.002, 2.4);
    this.playTone(480, 0.042, 'triangle', 0.048, 0, 340, 0.08);
    this.playTone(1240, 0.022, 'sine', 0.02, 0.004, 1060, 0);
  }

  /** Distinct metallic Armory latch engage (lower resonant clunk) vs release (brighter spring snap) */
  public playShopLock(locked: boolean) {
    if (this.muted || this.sfxVolume <= 0.001) return;
    if (locked) {
      // Heavy warm latch engage
      this.playNoiseBurst(0.028, 0.062, 0, 1280, 'bandpass', 0.003, 2.6);
      this.playTone(290, 0.075, 'triangle', 0.085, 0, 165, 0.14);
      this.playTone(148, 0.095, 'sine', 0.09, 0.018, 108, 0.16);
      this.playTone(620, 0.035, 'triangle', 0.036, 0.032, 480, 0.08);
    } else {
      // Crisp spring release
      this.playNoiseBurst(0.024, 0.048, 0, 2250, 'bandpass', 0.002, 2.2);
      this.playTone(410, 0.055, 'triangle', 0.065, 0, 610, 0.1);
      this.playTone(880, 0.065, 'sine', 0.042, 0.028, 1140, 0.08);
    }
  }

  /** Refined Munitorum brass latch + soft mechanical 8-slot shutter flutter when rerolling Armory */
  public playShopReroll() {
    if (this.muted || this.sfxVolume <= 0.001) return;
    // Warm damped brass latch body instead of harsh square click
    this.playNoiseBurst(0.048, 0.078, 0, 1750, 'bandpass', 0.003, 2.1);
    this.playTone(215, 0.082, 'triangle', 0.088, 0, 132, 0.2);
    this.playTone(112, 0.09, 'sine', 0.072, 0.01, 78, 0.18);
    // Gentle staggered card-shutter glide
    [760, 880, 1010, 1140, 1290].forEach((freq, idx) => {
      const t = 0.024 + idx * 0.024;
      this.playNoiseBurst(0.02, 0.026, t, 3100 + idx * 200, 'bandpass', 0.002, 2.0);
      this.playTone(freq, 0.036, 'triangle', 0.038, t, freq * 1.06, 0.08);
    });
  }

  /** Golden relic dissolution chime + Throne coin cascade (+ ticket seal ping if tickets refunded) */
  public playCharmSell(hasTicketRefund: boolean = false) {
    if (this.muted) return;
    this.playNoiseBurst(0.09, 0.07, 0, 4200, 'highpass');
    this.playTone(587.33, 0.09, 'triangle', 0.11, 0, 740);
    this.playTone(987.77, 0.14, 'sine', 0.11, 0.045, 1174.66);
    this.playTone(1318.51, 0.18, 'sine', 0.085, 0.09, 1396.91);
    if (hasTicketRefund) {
      this.playTone(1760, 0.22, 'triangle', 0.075, 0.125, 1864.66);
    }
  }

  /** Snappy Imperial Cogitator XP charge chirp (scales slightly for bulk x5 / rank-push clicks) */
  public playXpGain(clicks: number = 1) {
    if (this.muted) return;
    const bulk = clicks > 1;
    this.playTone(466.16, 0.075, 'triangle', 0.12, 0, 587.33);
    this.playTone(698.46, 0.11, 'sine', 0.12, 0.042, bulk ? 932.33 : 783.99);
    if (bulk) {
      this.playTone(1046.5, 0.16, 'triangle', 0.1, 0.085, 1174.66);
    }
  }

  private playTraitBrass(
    freqs: number[],
    delay: number,
    duration: number,
    volume: number = 0.12,
    filterStart: number = 1400,
    filterEnd: number = 620
  ) {
    freqs.forEach((f, idx) => {
      this.playFilteredTone(f, duration, 'sawtooth', volume / Math.max(1, freqs.length * 0.65), delay, {
        filterType: 'lowpass',
        filterFreq: filterStart,
        filterEndFreq: filterEnd,
        filterQ: 1.4,
        attackSec: Math.min(0.05, duration * 0.18),
        sustainRatio: 0.62,
      });
      if (idx === 0) {
        this.playFilteredTone(f * 1.006, duration * 0.96, 'sawtooth', volume * 0.42, delay, {
          filterType: 'lowpass',
          filterFreq: filterStart * 0.9,
          filterEndFreq: filterEnd,
          attackSec: 0.055,
          sustainRatio: 0.6,
        });
      }
    });
  }

  private playTraitBell(
    root: number,
    delay: number,
    duration: number,
    volume: number = 0.16,
    metalRatio: number = 2.008
  ) {
    // Rich inharmonic bronze partial series (cathedral bell / plague bell / forge anvil)
    this.playTone(root, duration, 'sine', volume, delay, undefined, 0.25);
    this.playTone(root * metalRatio, duration * 0.72, 'sine', volume * 0.52, delay, undefined, 0.2);
    this.playTone(root * 2.756, duration * 0.52, 'triangle', volume * 0.28, delay, undefined, 0.16);
    this.playTone(root * 0.5, duration * 1.08, 'sine', volume * 0.4, delay, undefined, 0.35);
    this.playNoiseBurst(0.025, volume * 0.45, delay, Math.min(4800, root * 6), 'bandpass', 0.006, 2.2);
  }

  private playTraitChoir(
    freqs: number[],
    delay: number,
    duration: number,
    volume: number = 0.11,
    bright: boolean = false
  ) {
    const fFreq = bright ? 1650 : 780;
    freqs.forEach((f) => {
      this.playFilteredTone(f, duration, 'sawtooth', volume / Math.max(1, freqs.length * 0.75), delay, {
        filterType: 'bandpass',
        filterFreq: fFreq * 0.75,
        filterMidFreq: fFreq * 1.25,
        filterEndFreq: fFreq * 0.85,
        filterQ: 2.2,
        vibratoRate: 4.8,
        vibratoDepth: f * 0.0045,
        attackSec: Math.min(0.14, duration * 0.28),
        sustainRatio: 0.65,
      });
    });
  }

  private playTraitDrum(delay: number, volume: number = 0.26, startHz: number = 128, endHz: number = 38) {
    this.playTone(startHz, 0.28, 'sine', volume, delay, endHz, 0.22);
    this.playNoiseBurst(0.09, volume * 0.38, delay, 340, 'lowpass', 0.006, 1.0);
  }

  /**
   * Distinct, lore-accurate signature audio cue for ALL 27 Traits/Factions.
   * Escalates dynamically for first activation, tier upgrades, and Capstone ★!
   */
  public playTraitActivate(
    traitId: TraitId,
    escalation: 'activate' | 'upgrade' | 'capstone' = 'activate'
  ) {
    const isUpgrade = escalation === 'upgrade';
    const isCapstone = escalation === 'capstone';
    const duckMs = isCapstone ? 1950 : isUpgrade ? 1400 : 1120;
    const gainBoost = isCapstone ? 1.18 : isUpgrade ? 1.08 : 1.0;
    this.duckBgm(duckMs);

    const v = (x: number) => Math.min(0.42, x * gainBoost);

    switch (traitId) {
      case 'orchard': {
        // Astra Militarum: Trench whistle -> marching snare & war drum -> crisp lasgun volley -> Guard horn!
        this.playFilteredTone(1960, 0.14, 'sine', v(0.12), 0, {
          midFreq: 2140,
          endFreq: 1880,
          filterFreq: 2400,
          vibratoRate: 28,
          vibratoDepth: 34,
          attackSec: 0.015,
        });
        [0.06, 0.16, 0.26].forEach((t, i) => {
          this.playTraitDrum(t, v(i === 2 ? 0.28 : 0.18), 118 - i * 8, 36);
          this.playNoiseBurst(0.04, v(0.13), t + 0.04, 2400, 'bandpass', 0.006, 2.0);
        });
        // Lasgun salvo snaps
        [0.14, 0.21, 0.30].forEach((t, i) => {
          this.playTone(980 + i * 110, 0.055, 'sawtooth', v(0.09), t, 210, 0.18);
        });
        this.playTraitBrass([146.83, 220, 293.66], 0.34, 0.56, v(0.16), 1300, 580);
        break;
      }

      case 'gilded': {
        // Adeptus Custodes: Auramite cathedral toll -> blinding solar choir -> Ten Thousand golden fanfare
        this.playTraitDrum(0, v(0.28), 110, 34);
        this.playTraitBell(440, 0.02, 0.95, v(0.17), 2.002);
        this.playTraitChoir([293.66, 440, 587.33, 739.99], 0.08, 0.85, v(0.13), true);
        [587.33, 880, 1174.66, 1760].forEach((n, i) => {
          this.playTone(n, 0.62, 'triangle', v(0.12), 0.14 + i * 0.055, undefined, 0.45);
          this.playTone(n * 1.004, 0.54, 'sine', v(0.09), 0.14 + i * 0.055, undefined, 0.48);
        });
        this.playTraitBrass([293.66, 440, 587.33], 0.24, 0.68, v(0.15), 1850, 860);
        break;
      }

      case 'geometer': {
        // Triều Đại Necron: Ancient monolith wake-hum -> Gauss flayer zap -> cold robotic geometric triad
        this.playFilteredTone(72, 0.58, 'sawtooth', v(0.18), 0, {
          midFreq: 96,
          endFreq: 58,
          filterType: 'lowpass',
          filterFreq: 380,
          filterMidFreq: 1450,
          filterEndFreq: 260,
          filterQ: 5.0,
        });
        // Iconic emerald Gauss flayer arc sweeps
        [0.05, 0.16, 0.27].forEach((t, i) => {
          this.playTone(1680 - i * 180, 0.12, 'square', v(0.085), t, 240, 0.25);
          this.playNoiseBurst(0.045, v(0.09), t, 3600 - i * 400, 'bandpass', 0.006, 4.0);
        });
        [293.66, 440, 622.25, 880].forEach((n, i) => {
          this.playFilteredTone(n, 0.34, 'square', v(0.075), 0.30 + i * 0.06, {
            filterType: 'bandpass',
            filterFreq: n * 2.2,
            filterQ: 4.5,
            attackSec: 0.012,
          });
        });
        break;
      }

      case 'fortune': {
        // Tiên Tri Aeldari: Haunting wraithbone harp cascade -> ethereal singing bowl -> Webway whisper
        this.playNoiseBurst(0.28, v(0.11), 0, 2800, 'bandpass', 0.08, 2.2);
        [523.25, 622.25, 783.99, 987.77, 1174.66, 1567.98].forEach((n, i) => {
          this.playFilteredTone(n, 0.65, 'sine', v(0.12), 0.04 + i * 0.055, {
            filterType: 'lowpass',
            filterFreq: 2800,
            vibratoRate: 6.2,
            vibratoDepth: n * 0.006,
            attackSec: 0.018,
          });
          this.playTone(n * 2, 0.42, 'sine', v(0.055), 0.06 + i * 0.055, undefined, 0.32);
        });
        // Mystic Farseer singing bowl swell
        this.playTone(392, 0.85, 'sine', v(0.13), 0.24, 395, 0.65);
        this.playTone(587.33, 0.78, 'sine', v(0.09), 0.28, 591, 0.6);
        break;
      }

      case 'clockwork': {
        // Adeptus Mechanicus: Pneumatic steam hiss -> iron cog ratchets -> Binharic cant -> Forge hammer!
        this.playNoiseBurst(0.22, v(0.16), 0, 3200, 'highpass', 0.02, 1.4);
        [0.02, 0.09, 0.15, 0.20, 0.25].forEach((t, i) => {
          this.playNoiseBurst(0.025, v(0.18), t, 2400 + i * 240, 'bandpass', 0.005, 3.0);
          this.playTone(310 + i * 85, 0.04, 'square', v(0.1), t, 180, 0.2);
        });
        // Binharic telemetry chirps
        [0.27, 0.31, 0.35].forEach((t, i) => {
          this.playTone(i % 2 === 0 ? 1180 : 1560, 0.032, 'square', v(0.07), t);
        });
        // Mighty Mars Forge anvil strike
        this.playTraitBell(392, 0.36, 0.78, v(0.18), 2.756);
        this.playTraitBrass([130.81, 196], 0.38, 0.48, v(0.12), 950, 420);
        break;
      }

      case 'tycoon': {
        // Thương Đoàn Rogue: Heavy vault latch -> Warrant wax stamp -> cascading Imperial Throne coins!
        this.playTraitDrum(0, v(0.24), 145, 52);
        this.playNoiseBurst(0.08, v(0.18), 0.02, 1500, 'bandpass', 0.006, 2.5);
        this.playTone(210, 0.08, 'square', v(0.11), 0.05, 110, 0.2);
        // Vault lock double click
        this.playTone(880, 0.045, 'triangle', v(0.12), 0.11, 660);
        // Sparkling cascading Throne coins
        [1318.51, 1567.98, 1760, 2093, 2349.32, 2637.02].forEach((n, i) => {
          this.playTone(n, 0.34, 'sine', v(0.13), 0.15 + i * 0.048, undefined, 0.38);
          this.playTone(n * 0.5, 0.22, 'triangle', v(0.07), 0.15 + i * 0.048, undefined, 0.3);
        });
        this.playTraitBrass([261.63, 329.63, 392], 0.3, 0.5, v(0.11), 1600, 900);
        break;
      }

      case 'cursed': {
        // Huyết Thệ Cuồng Chiến (Khorne — Sacred 8): Chainsword rev -> brutal 8-beat stomp -> Blood Horn!
        // Revving chainsword snarl
        this.playFilteredTone(64, 0.34, 'sawtooth', v(0.2), 0, {
          midFreq: 196,
          midTimeRatio: 0.52,
          endFreq: 112,
          filterType: 'bandpass',
          filterFreq: 420,
          filterMidFreq: 1480,
          filterEndFreq: 680,
          filterQ: 2.0,
          vibratoRate: 36,
          vibratoDepth: 14,
        });
        // Heavy brutal metallic cleave
        this.playNoiseBurst(0.14, v(0.22), 0.18, 1800, 'bandpass', 0.008, 1.5);
        // Sacred 8 rapid blood-drum beats
        for (let b = 0; b < 4; b++) {
          this.playTraitDrum(0.04 + b * 0.095, v(0.22 + b * 0.03), 108 - b * 6, 32);
        }
        // Dark tritone warhorn of Khorne
        this.playTraitBrass([73.42, 103.83, 146.83], 0.26, 0.72, v(0.22), 1650, 520);
        this.playTraitBell(146.83, 0.36, 0.55, v(0.11), 1.414);
        break;
      }

      case 'hex666': {
        // Hỗn Mang 666: Reality-tearing sub drop -> eerie tritone Warp bell -> crackling lightning
        this.playTone(132, 0.52, 'sawtooth', v(0.2), 0, 38, 0.45);
        this.playNoiseBurst(0.32, v(0.18), 0, 620, 'bandpass', 0.03, 1.6);
        // Dissonant Warp lightning cracks
        [0.08, 0.18, 0.29].forEach((t, i) => {
          this.playNoiseBurst(0.055, v(0.16), t, 3200 - i * 450, 'highpass', 0.005, 1.2);
          this.playTone(580 + i * 190, 0.07, 'sawtooth', v(0.09), t, 140);
        });
        // Infernal tritone cathedral toll
        this.playTraitBell(185, 0.18, 0.85, v(0.16), 1.414);
        this.playTraitBell(261.63, 0.26, 0.75, v(0.12), 1.498);
        break;
      }

      case 'scholar': {
        // Thư Viện Astartes: Heavy Codex slam -> crackling psychic arc -> resonant Librarium chord
        this.playTraitDrum(0, v(0.2), 140, 56);
        this.playNoiseBurst(0.16, v(0.15), 0.02, 2600, 'bandpass', 0.01, 1.8);
        // Rising psychic lightning hum
        this.playFilteredTone(220, 0.56, 'sawtooth', v(0.1), 0.08, {
          midFreq: 440,
          endFreq: 659.25,
          filterType: 'bandpass',
          filterFreq: 880,
          filterEndFreq: 2600,
          filterQ: 4.5,
        });
        [392, 493.88, 587.33, 739.99, 987.77].forEach((n, i) => {
          this.playTone(n, 0.52, 'triangle', v(0.13), 0.12 + i * 0.058, undefined, 0.5);
          this.playTone(n * 0.5, 0.44, 'sine', v(0.075), 0.12 + i * 0.058);
        });
        break;
      }

      case 'alchemist': {
        // Biologis Magos: Cryo-glass release -> bubbling bio-vat pops -> crystalline helix shimmer
        this.playNoiseBurst(0.18, v(0.14), 0, 4200, 'highpass', 0.02, 1.5);
        [0.05, 0.12, 0.18, 0.24, 0.30].forEach((t, i) => {
          this.playFilteredTone(210 + i * 95, 0.095, 'sine', v(0.16), t, {
            endFreq: 540 + i * 165,
            filterFreq: 1600,
            attackSec: 0.01,
          });
        });
        this.playTraitChoir([392, 493.88, 659.25], 0.26, 0.62, v(0.1), true);
        this.playTone(1318.51, 0.5, 'sine', v(0.12), 0.32, undefined, 0.52);
        this.playTone(1975.53, 0.42, 'sine', v(0.08), 0.37, undefined, 0.48);
        break;
      }

      case 'ambush': {
        // Raven Guard: Razor lightning-claw unsheathe -> shadow whoosh -> suppressed double-tap -> lethal drop
        this.playNoiseBurst(0.12, v(0.22), 0, 5200, 'highpass', 0.008, 2.2);
        this.playFilteredTone(2200, 0.18, 'sawtooth', v(0.11), 0.01, {
          endFreq: 540,
          filterType: 'bandpass',
          filterFreq: 3400,
          filterEndFreq: 900,
          filterQ: 3.0,
        });
        // Twin stealth suppressor thwips
        this.playNoiseBurst(0.045, v(0.2), 0.14, 900, 'bandpass', 0.005, 1.5);
        this.playTone(220, 0.06, 'triangle', v(0.16), 0.14, 64);
        this.playNoiseBurst(0.045, v(0.2), 0.22, 1100, 'bandpass', 0.005, 1.5);
        this.playTone(240, 0.06, 'triangle', v(0.16), 0.22, 68);
        // Dark raven dive impact
        this.playTraitDrum(0.30, v(0.3), 124, 34);
        this.playTone(1864.66, 0.28, 'triangle', v(0.08), 0.32, 1760, 0.4);
        break;
      }

      case 'harmony': {
        // Ultramarines: Disciplined Macragge drum roll -> heroic Roman brass fanfare!
        [0, 0.075, 0.15, 0.22].forEach((t, i) => {
          this.playTraitDrum(t, v(i === 3 ? 0.28 : 0.16), 116 + i * 6, 40);
        });
        this.playTraitBrass([261.63, 329.63, 392], 0.24, 0.42, v(0.16), 1600, 920);
        this.playTraitBrass([329.63, 392, 523.25], 0.38, 0.62, v(0.18), 1950, 1020);
        this.playTraitChoir([261.63, 392, 523.25], 0.28, 0.72, v(0.11), true);
        break;
      }

      case 'tribute': {
        // Thuế Thập Phân: Massive Administratum iron stamp -> golden tithe vault bell -> cascading chord
        this.playTraitDrum(0, v(0.26), 132, 42);
        this.playTraitBell(523.25, 0.06, 0.82, v(0.17), 2.0);
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, i) => {
          this.playTone(n, 0.42, 'triangle', v(0.14), 0.12 + i * 0.062, undefined, 0.48);
          this.playTone(n * 0.5, 0.36, 'sine', v(0.08), 0.12 + i * 0.062);
        });
        break;
      }

      case 'contraband': {
        // Tòa Dị Giáo Đen (Inquisition): Iron vault slam -> ominous seal thud -> clandestine minor brass
        this.playNoiseBurst(0.28, v(0.24), 0, 380, 'lowpass', 0.01, 1.2);
        this.playTraitDrum(0.02, v(0.3), 102, 30);
        this.playTraitBell(246.94, 0.12, 0.7, v(0.12), 2.76);
        this.playTraitBrass([110, 155.56, 164.81, 220], 0.18, 0.62, v(0.16), 980, 420);
        this.playTone(587.33, 0.36, 'triangle', v(0.1), 0.32, undefined, 0.45);
        break;
      }

      case 'blessed': {
        // Adepta Sororitas: Brazier flame whoosh -> soaring angelic soprano hymn -> cathedral organ bloom
        this.playNoiseBurst(0.24, v(0.13), 0, 1400, 'bandpass', 0.05, 1.2);
        this.playTraitChoir([392, 493.88, 587.33, 783.99, 987.77], 0.06, 0.92, v(0.16), true);
        [659.25, 783.99, 987.77, 1318.51, 1567.98].forEach((n, i) => {
          this.playTone(n, 0.58, 'sine', v(0.12), 0.12 + i * 0.06, undefined, 0.5);
          this.playTone(n * 0.5, 0.48, 'triangle', v(0.08), 0.12 + i * 0.06);
        });
        this.playTraitBell(783.99, 0.24, 0.72, v(0.11), 2.0);
        break;
      }

      case 'doomsday_dice': {
        // Xúc Xắc Biến Ảo (Tzeentch — Sacred 9): Dice clack -> iridescent reverse-warp cascade -> alien chime
        [0, 0.045, 0.09, 0.135].forEach((t, i) => {
          this.playNoiseBurst(0.03, v(0.18), t, 2200 + i * 420, 'bandpass', 0.005, 2.8);
          this.playTone(420 + (i % 2) * 280 + i * 60, 0.055, 'triangle', v(0.11), t);
        });
        // Reversed-feeling warped sweep
        this.playFilteredTone(260, 0.46, 'sawtooth', v(0.12), 0.14, {
          midFreq: 840,
          midTimeRatio: 0.75,
          endFreq: 1320,
          filterType: 'bandpass',
          filterFreq: 620,
          filterEndFreq: 3200,
          filterQ: 4.5,
          attackSec: 0.16,
        });
        [523.25, 659.25, 783.99, 987.77, 1244.51].forEach((n, i) => {
          this.playTone(n, 0.36, 'sine', v(0.12), 0.18 + i * 0.05, n * 1.04, 0.46);
        });
        break;
      }

      case 'aegis': {
        // Imperial Fists: Heavy bastion gate slam -> hexagonal energy barrier lock-on -> resolute anvil!
        this.playTraitDrum(0, v(0.32), 118, 32);
        this.playTraitBell(261.63, 0.02, 0.72, v(0.16), 2.756);
        // Hex shield charging lock buzz
        this.playFilteredTone(180, 0.32, 'sawtooth', v(0.11), 0.08, {
          endFreq: 540,
          filterType: 'bandpass',
          filterFreq: 640,
          filterEndFreq: 2100,
          filterQ: 3.5,
        });
        this.playTraitBrass([196, 261.63, 392], 0.18, 0.56, v(0.16), 1450, 720);
        this.playTone(783.99, 0.42, 'triangle', v(0.12), 0.28, undefined, 0.48);
        break;
      }

      case 'bloodfury': {
        // Blood Angels: Heavy double heartbeat THUMP-THUMP -> jump-pack roar -> tragic soaring cry!
        this.playTraitDrum(0, v(0.34), 92, 34);
        this.playTraitDrum(0.18, v(0.28), 86, 32);
        // Jump pack ignition rush
        this.playNoiseBurst(0.32, v(0.16), 0.22, 920, 'bandpass', 0.06, 1.0);
        // Tragic Sanguinary minor choir/brass cry
        this.playTraitChoir([293.66, 349.23, 440, 587.33], 0.24, 0.74, v(0.14), false);
        this.playTraitBrass([146.83, 220, 293.66, 349.23], 0.28, 0.62, v(0.16), 1600, 620);
        break;
      }

      case 'four_horsemen': {
        // White Scars: Galloping hooves -> blistering jetbike whip-crack -> steppe storm war-horn!
        [0, 0.06, 0.105, 0.20, 0.26, 0.305].forEach((t, i) => {
          this.playNoiseBurst(0.036, v(0.2), t, 760 + (i % 2) * 320, 'bandpass', 0.005, 1.6);
        });
        // Jetbike lightning scream across stereo space
        this.playFilteredTone(320, 0.38, 'sawtooth', v(0.12), 0.05, {
          midFreq: 1480,
          midTimeRatio: 0.48,
          endFreq: 260,
          filterType: 'bandpass',
          filterFreq: 800,
          filterMidFreq: 3200,
          filterEndFreq: 600,
          filterQ: 2.5,
        });
        this.playTraitBrass([146.83, 220, 293.66, 440], 0.2, 0.6, v(0.17), 1850, 760);
        break;
      }

      case 'beast_tamer': {
        // Lò Rèn Salamanders: Promethium furnace WHOOSH -> colossal dragon-anvil strike -> warm ember chord
        this.playNoiseBurst(0.38, v(0.2), 0, 580, 'lowpass', 0.06, 1.0);
        this.playFilteredTone(110, 0.38, 'sawtooth', v(0.18), 0.04, {
          midFreq: 210,
          endFreq: 95,
          filterFreq: 520,
          filterMidFreq: 1200,
          filterEndFreq: 360,
        });
        // Double molten hammer on Nocturne anvil
        this.playTraitBell(440, 0.14, 0.68, v(0.18), 2.756);
        this.playTraitBell(587.33, 0.30, 0.72, v(0.16), 2.756);
        this.playTraitBrass([196, 293.66, 392], 0.34, 0.52, v(0.12), 1200, 620);
        break;
      }

      case 'exorcist': {
        // Grey Knights: Blinding silver purification bell -> pure heroic unison choir -> demon-banishing beam!
        this.playNoiseBurst(0.24, v(0.16), 0, 3400, 'highpass', 0.02, 1.5);
        this.playTraitBell(523.25, 0.02, 1.05, v(0.2), 2.001);
        this.playTraitBell(1046.5, 0.08, 0.92, v(0.14), 2.0);
        this.playTraitChoir([523.25, 659.25, 783.99, 1046.5], 0.1, 0.88, v(0.16), true);
        this.playTraitBrass([261.63, 392, 523.25], 0.2, 0.68, v(0.15), 2100, 960);
        break;
      }

      case 'archfiend': {
        // Hắc Quân Đoàn: Catastrophic Titan Horn BRAAAM -> shattering brass -> dark echoing War-Choir
        this.playTraitDrum(0, v(0.36), 96, 26);
        this.playNoiseBurst(0.32, v(0.22), 0, 440, 'lowpass', 0.02, 1.2);
        this.playTraitBrass([55, 82.41, 110, 155.56], 0.04, 0.92, v(0.24), 1400, 420);
        this.playTraitChoir([110, 155.56, 220], 0.14, 0.82, v(0.14), false);
        this.playTraitBell(110, 0.26, 0.9, v(0.15), 1.414);
        break;
      }

      case 'sovereign': {
        // Ngai Vàng Terra: Astronomican organ & golden bell -> monumental Imperial Crown fanfare!
        this.playTraitDrum(0, v(0.34), 108, 30);
        this.playTraitBell(293.66, 0.02, 1.15, v(0.18), 2.0);
        this.playTraitChoir([293.66, 369.99, 440, 587.33], 0.06, 1.05, v(0.16), true);
        this.playTraitBrass([146.83, 220, 293.66, 369.99], 0.14, 0.56, v(0.18), 1900, 920);
        this.playTraitBrass([220, 293.66, 440, 587.33], 0.36, 0.78, v(0.2), 2200, 1050);
        this.playTone(1174.66, 0.7, 'sine', v(0.12), 0.44, undefined, 0.5);
        break;
      }

      case 'nurgle': {
        // Vệ Binh Tử Thần (Nurgle — Sacred 7): Double rusted bronze plague bell + toxic bubbling + fly drone
        this.playTraitBell(110, 0, 1.05, v(0.2), 1.94);
        this.playTraitBell(103.83, 0.28, 0.98, v(0.16), 1.92);
        // Viscous bubbling cauldron pops
        [0.08, 0.19, 0.31, 0.42].forEach((t, i) => {
          this.playFilteredTone(95 + i * 24, 0.11, 'sine', v(0.14), t, {
            endFreq: 210 + i * 40,
            filterFreq: 680,
            filterQ: 3.5,
          });
        });
        // Deep droning plague-swarm hum
        this.playFilteredTone(73.42, 0.72, 'sawtooth', v(0.13), 0.06, {
          endFreq: 65.41,
          filterType: 'lowpass',
          filterFreq: 320,
          vibratoRate: 18,
          vibratoDepth: 6,
        });
        break;
      }

      case 'slaanesh': {
        // Con Của Hoàng Đế (Slaanesh — Sacred 6): Whip-crack -> ecstatic sonic scream -> gilded choir!
        this.playNoiseBurst(0.055, v(0.24), 0, 3800, 'highpass', 0.004, 1.8);
        this.playFilteredTone(260, 0.32, 'sawtooth', v(0.14), 0.02, {
          midFreq: 980,
          endFreq: 1480,
          filterType: 'bandpass',
          filterFreq: 900,
          filterEndFreq: 3800,
          filterQ: 3.8,
        });
        // Lush ecstatic detuned synth harmonic cascade
        [329.63, 415.3, 493.88, 659.25, 830.61, 987.77, 1318.5].forEach((n, i) => {
          this.playTone(n, 0.42, 'sawtooth', v(0.075), 0.08 + i * 0.04, n * 1.02, 0.48);
          this.playTone(n * 1.008, 0.42, 'sine', v(0.085), 0.09 + i * 0.04, undefined, 0.5);
        });
        break;
      }

      case 'orks': {
        // Orks Da Xanh: Scrap engine rev -> punchy DAKKA-DAKKA-DAKKA -> bellowing WAAAGH! horn!!
        this.playFilteredTone(58, 0.24, 'sawtooth', v(0.18), 0, {
          midFreq: 145,
          endFreq: 88,
          filterFreq: 420,
          filterMidFreq: 1100,
          filterEndFreq: 480,
          vibratoRate: 30,
          vibratoDepth: 11,
        });
        // Staccato Dakka gunfire burst (5 punchy shots!)
        [0.05, 0.125, 0.195, 0.265, 0.33].forEach((t, i) => {
          this.playNoiseBurst(0.048, v(0.24), t, 980 + (i % 2) * 360, 'bandpass', 0.004, 1.3);
          this.playTone(175 - (i % 2) * 28, 0.055, 'square', v(0.14), t, 56, 0.18);
        });
        // Big sloppy choppy war-drum + bellowing WAAAGH! low brass roar
        this.playTraitDrum(0.24, v(0.32), 130, 38);
        this.playTraitDrum(0.36, v(0.34), 118, 34);
        this.playTraitBrass([98, 123.47, 146.83], 0.30, 0.64, v(0.22), 1600, 560);
        break;
      }

      case 'tyranids': {
        // Bầy Đàn Tyranids: Skittering chitin clicks -> alien Hive-Mind screech -> acid hiss -> Leviathan roar!
        [0, 0.04, 0.075, 0.11, 0.145].forEach((t, i) => {
          this.playNoiseBurst(0.02, v(0.16), t, 3600 + (i % 3) * 750, 'bandpass', 0.003, 4.5);
        });
        // Eerie alien bio-psychic scream descending
        this.playFilteredTone(1580, 0.44, 'sawtooth', v(0.12), 0.08, {
          midFreq: 2140,
          midTimeRatio: 0.28,
          endFreq: 520,
          filterType: 'bandpass',
          filterFreq: 2200,
          filterMidFreq: 3100,
          filterEndFreq: 780,
          filterQ: 5.5,
          vibratoRate: 16,
          vibratoDepth: 65,
        });
        // Acid spore hiss + subterranean Hive Leviathan bass roar
        this.playNoiseBurst(0.36, v(0.16), 0.18, 2200, 'highpass', 0.03, 1.2);
        this.playFilteredTone(96, 0.68, 'sawtooth', v(0.22), 0.22, {
          midFreq: 78,
          endFreq: 42,
          filterType: 'lowpass',
          filterFreq: 480,
          filterEndFreq: 180,
          vibratoRate: 9,
          vibratoDepth: 6,
        });
        break;
      }

      case 'knights': {
        // Kỵ Sĩ Đế Chế: Imperial Warhorn (D2 + A2 lowpass) -> thunderous Titan footsteps -> metallic anvil & heroic brass
        this.playFilteredTone(73.42, 0.56, 'sawtooth', v(0.24), 0, {
          midFreq: 73.42,
          endFreq: 71.5,
          filterType: 'lowpass',
          filterFreq: 450,
          filterEndFreq: 260,
          filterQ: 1.8,
        });
        this.playFilteredTone(110, 0.56, 'sawtooth', v(0.20), 0.015, {
          midFreq: 110,
          endFreq: 108.5,
          filterType: 'lowpass',
          filterFreq: 450,
          filterEndFreq: 280,
          filterQ: 1.6,
        });
        this.playTraitDrum(0.16, v(0.32), 110, 34);
        this.playTraitBell(620, 0.17, 0.44, v(0.16), 2.756);
        this.playNoiseBurst(0.22, v(0.18), 0.16, 820, 'lowpass', 0.008, 1.2);
        this.playTraitBrass([146.83, 220, 293.66, 440], 0.24, 0.62, v(0.18), 1650, 740);
        break;
      }

      case 'deathwatch': {
        // Biệt Đội Tử Vệ: Auspex tactical target-lock chirp -> dark Ceramite anvil hit -> silver-steel Inquisition brass
        this.playFilteredTone(1320, 0.08, 'triangle', v(0.14), 0, {
          endFreq: 1760,
          filterType: 'bandpass',
          filterFreq: 1800,
          filterQ: 2.5,
        });
        this.playFilteredTone(1760, 0.09, 'triangle', v(0.14), 0.075, {
          endFreq: 2093,
          filterType: 'bandpass',
          filterFreq: 2100,
          filterQ: 2.5,
        });
        this.playTraitDrum(0.15, v(0.28), 124, 38);
        this.playTraitBell(659.25, 0.16, 0.48, v(0.16), 2.41);
        this.playTraitBrass([164.81, 246.94, 329.63, 493.88], 0.20, 0.58, v(0.18), 1750, 820);
        break;
      }
    }

    // === ESCALATION CODA: Makes Tier Upgrades & Capstone ★ genuinely unforgettable! ===
    if (isUpgrade) {
      this.playTraitDrum(0.46, v(0.22), 118, 36);
      this.playTone(587.33, 0.34, 'triangle', v(0.12), 0.48, undefined, 0.42);
      this.playTone(880, 0.48, 'sine', v(0.12), 0.56, undefined, 0.48);
    } else if (isCapstone) {
      // Monumental Imperial Finale layered right after the faction's signature opening!
      this.playTraitDrum(0.42, 0.34, 112, 26);
      this.playTraitDrum(0.72, 0.36, 98, 24);
      this.playTraitBell(587.33, 0.48, 1.35, 0.18, 2.002);
      this.playTraitBrass([146.83, 220, 293.66, 440, 587.33], 0.52, 1.15, 0.18, 2200, 880);
      this.playTraitChoir([293.66, 440, 587.33, 880], 0.58, 1.25, 0.14, true);
      this.playNoiseBurst(0.42, 0.16, 0.48, 1800, 'bandpass', 0.05, 1.2);
    }
  }

  /** Biệt Đội Tử Vệ: Quest completion fanfare (steel horn + victory bell scaled by Tier 1-4) */
  public playDeathwatchComplete(tier: 1 | 2 | 3 | 4 = 1) {
    this.duckBgm(tier >= 3 ? 720 : 520);
    const scale = 0.85 + tier * 0.12;
    const baseFreqs =
      tier === 4
        ? [220, 329.63, 440, 659.25, 880]
        : tier === 3
          ? [196, 293.66, 392, 587.33]
          : tier === 2
            ? [174.61, 261.63, 349.23, 523.25]
            : [164.81, 246.94, 329.63];
    this.playTraitDrum(0, 0.24 * scale, 128, 42);
    this.playTraitBrass(baseFreqs, 0.04, 0.45 + tier * 0.08, 0.15 * scale, 1850, 920);
    this.playTraitBell(tier >= 3 ? 880 : 659.25, 0.12, 0.55 + tier * 0.1, 0.14 * scale, 2.002);
    if (tier >= 3) {
      this.playTone(1046.5, 0.36, 'sine', 0.11 * scale, 0.24, undefined, 0.42);
    }
  }

  /** Biệt Đội Tử Vệ: Quest failure discipline penalty (heavy low brass + tactical warning klaxon) */
  public playDeathwatchFail() {
    this.duckBgm(540);
    this.playTraitDrum(0, 0.28, 92, 30);
    this.playFilteredTone(130.81, 0.44, 'sawtooth', 0.2, 0.02, {
      midFreq: 116.54,
      endFreq: 98.0,
      filterType: 'lowpass',
      filterFreq: 520,
      filterEndFreq: 210,
      filterQ: 2.0,
    });
    this.playFilteredTone(311.13, 0.16, 'square', 0.09, 0.06, {
      endFreq: 233.08,
      filterType: 'bandpass',
      filterFreq: 680,
      filterQ: 3.0,
    });
    this.playFilteredTone(277.18, 0.22, 'square', 0.09, 0.24, {
      endFreq: 185.0,
      filterType: 'bandpass',
      filterFreq: 540,
      filterQ: 3.0,
    });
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
   * Ferocious Warhammer 40K lore-accurate vocalizations for every Chiến Hồn
   * (base & evolved forms). Uses layered synthesis, soft saturation, servo/anvil
   * harmonics, gothic organ chords, and reactor/melta sweeps while staying
   * cleanly balanced against the BGM.
   */
  public playBeastIdleCry(
    beastId: BeastId,
    evolved: boolean = false,
    dragonForm: DragonEvolution | null = null
  ) {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Gentle local saturation helper for snarls, brass, and drake roars
    const playDrivenGrowl = (
      freq: number,
      midFreq: number,
      endFreq: number,
      duration: number,
      type: OscillatorType,
      volume: number,
      delay: number,
      opts: {
        filterFreq: number;
        filterMidFreq: number;
        filterEndFreq: number;
        filterQ?: number;
        drive?: number;
        raspHz?: number;
        raspDepth?: number;
        attackSec?: number;
        sustainRatio?: number;
      }
    ) => {
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(24, freq), now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, midFreq), now + duration * 0.34);
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), now + duration);

        let raspOsc: OscillatorNode | null = null;
        if (opts.raspHz && opts.raspDepth) {
          raspOsc = ctx.createOscillator();
          const raspGain = ctx.createGain();
          raspOsc.type = 'sawtooth';
          raspOsc.frequency.setValueAtTime(opts.raspHz, now);
          raspGain.gain.setValueAtTime(opts.raspDepth, now);
          raspOsc.connect(raspGain);
          raspGain.connect(osc.frequency);
          raspOsc.start(now);
          raspOsc.stop(now + duration + 0.05);
        }

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(opts.filterQ ?? 2.2, now);
        filter.frequency.setValueAtTime(Math.max(60, opts.filterFreq), now);
        filter.frequency.exponentialRampToValueAtTime(
          Math.max(60, opts.filterMidFreq),
          now + duration * 0.32
        );
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, opts.filterEndFreq), now + duration);

        const gain = ctx.createGain();
        const scaledVol = Math.max(0.0001, volume * this.sfxVolume);
        const atk = Math.min(opts.attackSec ?? 0.018, duration * 0.35);
        const sus = Math.max(atk + 0.015, duration * (opts.sustainRatio ?? 0.56));
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(scaledVol, now + atk);
        gain.gain.linearRampToValueAtTime(scaledVol * 0.88, now + sus);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        const drive = opts.drive ?? 0;
        if (drive > 0 && typeof ctx.createWaveShaper === 'function') {
          const shaper = ctx.createWaveShaper();
          const samples = 256;
          const curve = new Float32Array(samples);
          const k = drive * 18;
          for (let i = 0; i < samples; i++) {
            const x = (i * 2) / samples - 1;
            curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
          }
          shaper.curve = curve;
          shaper.oversample = '2x';
          osc.connect(shaper);
          shaper.connect(filter);
        } else {
          osc.connect(filter);
        }

        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.05);
      } catch {
        // Fallback silently on unsupported WebAudio environments
      }
    };

    // Short metallic strike / anvil / servo clank
    const playMetalClang = (baseHz: number, volume: number, delay: number, decay: number = 0.22) => {
      this.playTone(baseHz, decay, 'triangle', volume, delay, baseHz * 0.96, 0.14);
      this.playTone(baseHz * 2.13, decay * 0.72, 'sine', volume * 0.55, delay, baseHz * 2.08, 0.1);
      this.playTone(baseHz * 3.41, decay * 0.45, 'sine', volume * 0.35, delay, undefined, 0.08);
    };

    if (beastId === 'beast_cat') {
      if (!evolved) {
        // ── Chiến Ngao Arbites (Cyber-Mastiff): fierce double metallic bark-snarl + servo jaw snap ──
        playDrivenGrowl(195, 315, 102, 0.22, 'sawtooth', 0.15, 0, {
          filterFreq: 540,
          filterMidFreq: 1380,
          filterEndFreq: 380,
          filterQ: 2.8,
          drive: 0.9,
          raspHz: 34,
          raspDepth: 22,
          attackSec: 0.012,
          sustainRatio: 0.42,
        });
        this.playFilteredTone(98, 0.2, 'square', 0.085, 0, {
          midFreq: 138,
          endFreq: 58,
          filterType: 'lowpass',
          filterFreq: 280,
          attackSec: 0.01,
        });
        this.playNoiseBurst(0.06, 0.09, 0.005, 2900, 'highpass', 0.006, 1.4);
        playMetalClang(680, 0.055, 0.01, 0.12);

        // Aggressive follow-up cyber-bark or low servo snarl
        if (Math.random() < 0.68) {
          playDrivenGrowl(220, 345, 114, 0.2, 'sawtooth', 0.135, 0.25, {
            filterFreq: 620,
            filterMidFreq: 1520,
            filterEndFreq: 410,
            filterQ: 2.8,
            drive: 1.0,
            raspHz: 38,
            raspDepth: 24,
            attackSec: 0.012,
            sustainRatio: 0.4,
          });
          this.playNoiseBurst(0.055, 0.085, 0.255, 3150, 'highpass', 0.006, 1.5);
          playMetalClang(740, 0.05, 0.26, 0.11);
        } else {
          playDrivenGrowl(112, 130, 74, 0.34, 'sawtooth', 0.11, 0.23, {
            filterFreq: 320,
            filterMidFreq: 460,
            filterEndFreq: 190,
            filterQ: 2.4,
            drive: 0.85,
            raspHz: 26,
            raspDepth: 16,
            attackSec: 0.03,
            sustainRatio: 0.6,
          });
        }
        return;
      }

      // ── Chiến Ngao Custodes (Auramite War-Hound): deep lion-hound war roar + noble golden brass fifth ──
      playMetalClang(1080, 0.05, 0, 0.16);
      playDrivenGrowl(118, 174, 72, 0.46, 'sawtooth', 0.155, 0.02, {
        filterFreq: 360,
        filterMidFreq: 1120,
        filterEndFreq: 260,
        filterQ: 2.5,
        drive: 1.1,
        raspHz: 28,
        raspDepth: 15,
        attackSec: 0.028,
        sustainRatio: 0.54,
      });
      this.playTone(58.27, 0.48, 'sine', 0.14, 0.01, 41.2, 0.52);
      this.playNoiseBurst(0.24, 0.085, 0.06, 780, 'bandpass', 0.03, 1.2);

      // Regal Auramite brass horn fifth (D3 + A3 + D4) swelling out of the roar
      [146.83, 220.0, 293.66].forEach((hz, i) => {
        this.playFilteredTone(hz, 0.52, 'sawtooth', i === 2 ? 0.048 : 0.062, 0.16, {
          endFreq: hz * 0.996,
          filterType: 'lowpass',
          filterFreq: 420,
          filterMidFreq: 980,
          filterEndFreq: 520,
          filterQ: 1.6,
          attackSec: 0.08,
          sustainRatio: 0.58,
          vibratoRate: 4.8,
          vibratoDepth: 1.8,
        });
      });
      return;
    }

    if (beastId === 'beast_deer') {
      if (!evolved) {
        // ── Thiên Sứ Cherub (Servo-Cherub): mechanical wing-flutter + gothic sanctuary bell + vox telemetry ──
        [0, 0.078, 0.156].forEach((t, i) => {
          this.playNoiseBurst(0.068, 0.068, t, 1500 + i * 280, 'bandpass', 0.014, 2.4);
        });
        // Bronze thurible / sanctuary bell fifth (E5 + B5 + shimmer E6)
        this.playTone(659.25, 0.42, 'sine', 0.082, 0.05, 654, 0.18);
        this.playTone(987.77, 0.36, 'triangle', 0.048, 0.055, 982, 0.15);
        this.playTone(1318.51, 0.28, 'sine', 0.036, 0.07, undefined, 0.12);
        // Mechanicus vox-cherub double confirmation chirp
        this.playTone(1480, 0.065, 'sine', 0.055, 0.24, 1940, 0.5);
        this.playTone(1240, 0.085, 'sine', 0.048, 0.32, 1620, 0.45);
        this.playNoiseBurst(0.05, 0.03, 0.24, 3800, 'highpass', 0.008, 1.5);
        return;
      }

      // ── Thánh Dực Seraphim: gothic cathedral pipe-organ chord + soaring golden war-trumpet + sanctuary chimes ──
      // Radiant wing-sweep
      this.playNoiseBurst(0.32, 0.075, 0, 1450, 'bandpass', 0.08, 1.8);

      // Cathedral D-minor organ/choir chord (D3, A3, D4, F4)
      [146.83, 220.0, 293.66, 349.23].forEach((hz, i) => {
        this.playFilteredTone(hz, 0.68, i < 2 ? 'sawtooth' : 'triangle', i < 2 ? 0.055 : 0.062, 0.02, {
          filterType: 'lowpass',
          filterFreq: 480,
          filterMidFreq: 1050,
          filterEndFreq: 560,
          filterQ: 1.4,
          attackSec: 0.11,
          sustainRatio: 0.62,
          vibratoRate: 5.0,
          vibratoDepth: 2.2,
        });
      });

      // Soaring Seraphim golden trumpet call (A4 -> D5)
      this.playFilteredTone(440.0, 0.17, 'sawtooth', 0.072, 0.09, {
        endFreq: 444.0,
        filterType: 'lowpass',
        filterFreq: 950,
        filterMidFreq: 1650,
        filterEndFreq: 1200,
        filterQ: 1.8,
        attackSec: 0.03,
        sustainRatio: 0.68,
      });
      this.playFilteredTone(587.33, 0.44, 'sawtooth', 0.082, 0.25, {
        filterType: 'lowpass',
        filterFreq: 1100,
        filterMidFreq: 1950,
        filterEndFreq: 860,
        filterQ: 1.7,
        attackSec: 0.035,
        sustainRatio: 0.6,
        vibratoRate: 5.6,
        vibratoDepth: 5.5,
      });

      // Reverberant sanctus bell echo
      this.playTone(1174.66, 0.36, 'sine', 0.048, 0.34, undefined, 0.18);
      this.playTone(880.0, 0.34, 'sine', 0.036, 0.5, undefined, 0.18);
      return;
    }

    // ── Beast Dragon: Salamanders Forge-Wyrm (base & 3 iconic 40K evolutions) ──
    if (!evolved) {
      // Cơ Long Đúc Lò: pressurized furnace hiss + Nocturne anvil clang + volcanic growl
      playMetalClang(520, 0.082, 0, 0.24);
      playDrivenGrowl(136, 192, 92, 0.38, 'sawtooth', 0.145, 0.04, {
        filterFreq: 380,
        filterMidFreq: 840,
        filterEndFreq: 250,
        filterQ: 2.3,
        drive: 0.95,
        raspHz: 25,
        raspDepth: 14,
        attackSec: 0.032,
        sustainRatio: 0.56,
      });
      this.playTone(68, 0.36, 'sine', 0.12, 0.03, 49, 0.54);
      this.playNoiseBurst(0.24, 0.09, 0.18, 1250, 'bandpass', 0.03, 1.3);
      return;
    }

    if (dragonForm === 'water') {
      // ── Cơ Long Plasma: iconic 40K plasma turbine charge + deep drake growl + EMP ion snap + steam vent ──
      // Rising plasma coil whine
      this.playFilteredTone(215, 0.34, 'sawtooth', 0.085, 0, {
        midFreq: 520,
        midTimeRatio: 0.58,
        endFreq: 960,
        filterType: 'bandpass',
        filterFreq: 480,
        filterMidFreq: 1450,
        filterEndFreq: 2650,
        filterQ: 4.2,
        attackSec: 0.06,
        sustainRatio: 0.72,
      });
      this.playFilteredTone(322, 0.32, 'sine', 0.055, 0.02, {
        endFreq: 1440,
        attackSec: 0.06,
        sustainRatio: 0.7,
      });
      // Deep armored drake resonance underneath
      playDrivenGrowl(88, 132, 66, 0.48, 'sawtooth', 0.135, 0.05, {
        filterFreq: 260,
        filterMidFreq: 680,
        filterEndFreq: 210,
        filterQ: 2.2,
        drive: 0.9,
        raspHz: 22,
        raspDepth: 12,
        attackSec: 0.04,
        sustainRatio: 0.6,
      });
      // Plasma discharge snap + coolant steam hiss
      this.playTone(540, 0.18, 'triangle', 0.115, 0.33, 68, 0.25);
      this.playNoiseBurst(0.11, 0.095, 0.33, 3300, 'highpass', 0.008, 1.4);
      this.playNoiseBurst(0.28, 0.072, 0.38, 1080, 'bandpass', 0.04, 1.6);
      return;
    }

    if (dragonForm === 'ice') {
      // ── Cơ Long Hư Không / Stasis: time-dilation bass drop + eerie void-drake shriek + frost shards ──
      // Stasis field gravity drop
      this.playTone(178, 0.56, 'sine', 0.145, 0, 44, 0.5);
      playDrivenGrowl(124, 96, 54, 0.52, 'sawtooth', 0.095, 0.02, {
        filterFreq: 420,
        filterMidFreq: 260,
        filterEndFreq: 140,
        filterQ: 2.4,
        drive: 0.65,
        raspHz: 14,
        raspDepth: 8,
        attackSec: 0.03,
        sustainRatio: 0.62,
      });
      // Eerie metallic void-drake resonant call
      this.playFilteredTone(435, 0.42, 'triangle', 0.078, 0.04, {
        midFreq: 645,
        midTimeRatio: 0.35,
        endFreq: 350,
        filterType: 'bandpass',
        filterFreq: 1150,
        filterMidFreq: 2250,
        filterEndFreq: 860,
        filterQ: 3.4,
        vibratoRate: 11,
        vibratoDepth: 9,
        attackSec: 0.05,
        sustainRatio: 0.55,
      });
      // Crystalline stasis ice chimes
      this.playNoiseBurst(0.22, 0.068, 0.08, 3200, 'highpass', 0.03, 2.2);
      [1975.53, 1479.98, 1174.66].forEach((hz, i) => {
        this.playTone(hz, 0.28, 'sine', 0.048, 0.2 + i * 0.065, hz * 0.985, 0.22);
      });
      return;
    }

    // ── Cơ Long Melta / Địa Ngục (Fire): twin-oscillator Hell-Drake roar + Melta sizzle + furnace shockwave ──
    playMetalClang(340, 0.072, 0, 0.16);
    playDrivenGrowl(82, 142, 54, 0.58, 'sawtooth', 0.165, 0.02, {
      filterFreq: 300,
      filterMidFreq: 1240,
      filterEndFreq: 220,
      filterQ: 2.6,
      drive: 1.3,
      raspHz: 31,
      raspDepth: 19,
      attackSec: 0.028,
      sustainRatio: 0.58,
    });
    // Fifth harmonic demonic twin-voice roar
    playDrivenGrowl(123, 213, 81, 0.54, 'sawtooth', 0.105, 0.035, {
      filterFreq: 420,
      filterMidFreq: 1480,
      filterEndFreq: 290,
      filterQ: 2.2,
      drive: 1.15,
      raspHz: 35,
      raspDepth: 16,
      attackSec: 0.035,
      sustainRatio: 0.54,
    });
    // Sub-bass furnace shockwave
    this.playTone(50, 0.58, 'sine', 0.16, 0.01, 33, 0.56);
    // Superheated Melta microwave roar & molten slag crackle
    this.playNoiseBurst(0.42, 0.11, 0.04, 520, 'lowpass', 0.04, 1.1);
    this.playNoiseBurst(0.32, 0.078, 0.09, 2550, 'bandpass', 0.05, 1.7);
  }

  /** Signature elemental SFX when an evolved Divine Beast triggers its active grid skill */
  public playBeastSkill(kind: BeastSkillKind) {
    if (this.muted || this.sfxVolume <= 0.001) return;
    this.duckBgm(950);
    switch (kind) {
      case 'fire_scorch': {
        // Blazing hellfire ignition roar + crackling embers + molten burst
        this.playNoiseBurst(0.42, 0.34, 0, 520, 'lowpass');
        this.playNoiseBurst(0.22, 0.22, 0.06, 2900, 'highpass');
        this.playTone(165, 0.34, 'sawtooth', 0.24, 0, 420, 0.45);
        this.playTone(110, 0.44, 'sawtooth', 0.26, 0.12, 58, 0.4);
        this.playTone(587.33, 0.26, 'triangle', 0.16, 0.22, 880, 0.4);
        break;
      }
      case 'fire_ward': {
        // Molten dragon flame shield wall deflecting 3 Chaos Stars
        this.playNoiseBurst(0.36, 0.3, 0, 740, 'bandpass');
        this.playTone(130.81, 0.38, 'sawtooth', 0.24, 0, 261.63, 0.46);
        this.playTone(392.0, 0.34, 'triangle', 0.2, 0.08, 523.25, 0.42);
        this.playTone(783.99, 0.28, 'sine', 0.14, 0.16, 1046.5, 0.4);
        break;
      }
      case 'ice_freeze': {
        // Sweeping sub-zero glacial breath torrent (crystal lock snap fires on resolve!)
        this.playNoiseBurst(0.56, 0.28, 0, 2200, 'bandpass', 0.06, 1.4);
        this.playNoiseBurst(0.46, 0.2, 0.05, 4200, 'highpass', 0.08, 0.9);
        this.playTone(220, 0.42, 'triangle', 0.14, 0, 146.83, 0.4);
        [1318.51, 1760.0, 2349.32].forEach((n, idx) => {
          this.playTone(n, 0.34, 'sine', 0.13, 0.05 + idx * 0.07, n * 1.06, 0.45);
        });
        break;
      }
      case 'water_morph': {
        // Swirling aquatic cleanse wave + shimmering droplet pop
        this.playNoiseBurst(0.28, 0.22, 0, 950, 'bandpass');
        [329.63, 440, 587.33, 880].forEach((n, idx) => {
          this.playTone(n, 0.24, 'sine', 0.17, idx * 0.045, n * 1.18, 0.4);
        });
        break;
      }
      case 'water_tidal_charge': {
        // Rising plasma reactor siphon hum + charged turbine lock
        this.playNoiseBurst(0.32, 0.18, 0, 1400, 'bandpass');
        this.playTone(196, 0.36, 'sine', 0.18, 0, 587.33, 0.45);
        [440, 587.33, 783.99, 1046.5].forEach((n, idx) => {
          this.playTone(n, 0.22, 'triangle', 0.14, 0.06 + idx * 0.055, n * 1.12, 0.42);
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
        // Auspicious Imperial Custodes strike + cascading golden coin chimes
        [1046.5, 1318.51, 1567.98, 2093.0].forEach((n, idx) => {
          this.playTone(n, 0.34, 'sine', 0.18, idx * 0.048, undefined, 0.45);
          this.playTone(n * 1.498, 0.22, 'triangle', 0.09, idx * 0.048);
        });
        break;
      }
    }
  }

  /** Crisp diamond crystal snap SFX when Cơ Long Hư Không locks a cell into Stasis Ice */
  public playIceCrystalSnap() {
    if (this.muted || this.sfxVolume <= 0.001) return;
    this.playNoiseBurst(0.14, 0.22, 0, 5200, 'highpass');
    [1567.98, 2093.0, 2637.02, 3135.96].forEach((n, idx) => {
      this.playTone(n, 0.28, 'sine', 0.15, idx * 0.028, n * 0.96, 0.42);
      this.playTone(n * 0.5, 0.22, 'triangle', 0.08, idx * 0.028);
    });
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
    if (this.muted) return;
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.16, i * 0.058);
      if (i >= 2) {
        this.playTone(n * 2, 0.2, 'sine', 0.05, i * 0.058 + 0.015);
      }
    });
    // Warm brass base chord underneath
    this.playTone(220, 0.36, 'sawtooth', 0.07, 0.04, 220, 0.3);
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

  public playAugmentOpen() {
    if (this.muted || this.sfxVolume <= 0.001) return;
    this.duckBgm(650);
    this.playNoiseBurst(0.08, 0.032, 0, 2200, 'bandpass', 0.015, 1.8);
    this.playTone(293.66, 0.38, 'triangle', 0.085, 0, 293.66, 0.25);
    this.playTone(440, 0.42, 'sine', 0.075, 0.045, 440, 0.28);
    this.playTone(587.33, 0.48, 'sine', 0.065, 0.095, 587.33, 0.32);
  }

  public playAugmentSelect(tier: string = 'gold') {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const isHigh = tier === 'prismatic' || tier === 'mythic' || tier === 'relic';
    this.playNoiseBurst(0.055, 0.05, 0, 2600, 'bandpass', 0.003, 2.2);
    const notes = isHigh
      ? [392, 493.88, 587.33, 783.99, 1046.5]
      : [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'triangle', 0.095, idx * 0.045, n * 1.005, 0.3);
      this.playTone(n * 1.5, 0.2, 'sine', 0.032, 0.015 + idx * 0.045, n * 1.5, 0.24);
    });
  }

  public playVictoryFanfare() {
    if (this.muted || this.sfxVolume <= 0.001) return;
    this.duckBgm(2400);
    // Majestic ascending Imperial cathedral horn & bell chord
    const fanfare = [
      { f: 293.66, t: 0, d: 0.42, v: 0.12 },
      { f: 369.99, t: 0.12, d: 0.42, v: 0.12 },
      { f: 440.0, t: 0.24, d: 0.45, v: 0.13 },
      { f: 587.33, t: 0.38, d: 0.95, v: 0.15 },
      { f: 739.99, t: 0.44, d: 0.92, v: 0.11 },
      { f: 880.0, t: 0.52, d: 1.05, v: 0.12 },
    ];
    fanfare.forEach((n) => {
      this.playTone(n.f, n.d, 'triangle', n.v, n.t, n.f, 0.42);
      this.playTone(n.f * 0.5, n.d, 'sine', n.v * 0.65, n.t, n.f * 0.5, 0.35);
    });
    this.playSacredBellNote(1174.66, 1.35, 0.085, 0.42, 0.72);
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
    if (this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.duckBgm(1350);

    // 1. Abyssal Sub-Bass Warp Horn Drop (distorted brass-void dread rumble)
    try {
      const now = ctx.currentTime;
      const hornOsc = ctx.createOscillator();
      const hornSub = ctx.createOscillator();
      const shaper = ctx.createWaveShaper();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      const samples = 256;
      const curve = new Float32Array(samples);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = ((1 + 14) * x) / (1 + 14 * Math.abs(x));
      }
      shaper.curve = curve;
      shaper.oversample = '2x';

      hornOsc.type = 'sawtooth';
      hornOsc.frequency.setValueAtTime(65.41, now);
      hornOsc.frequency.exponentialRampToValueAtTime(29.14, now + 0.78);

      hornSub.type = 'sine';
      hornSub.frequency.setValueAtTime(58, now);
      hornSub.frequency.exponentialRampToValueAtTime(26, now + 0.82);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(4.2, now);
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(1180, now + 0.22);
      filter.frequency.exponentialRampToValueAtTime(210, now + 0.82);

      const vol = Math.max(0.0001, 0.24 * this.sfxVolume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.04);
      gain.gain.linearRampToValueAtTime(vol * 0.86, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.86);

      hornOsc.connect(shaper);
      shaper.connect(filter);
      hornSub.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      hornOsc.start(now);
      hornSub.start(now);
      hornOsc.stop(now + 0.9);
      hornSub.stop(now + 0.9);
    } catch {
      // Fallback safely on constrained audio contexts
    }

    // 2. Three staggered cursed cell lock-in slams (synced 0ms / 115ms / 230ms with cells 1->2->3)
    const lockNotes = [185.0, 130.81, 92.5]; // F#3 -> C3 -> F#2 (demonic tritone descent)
    lockNotes.forEach((hz, idx) => {
      const t = idx * 0.115;
      // Heavy metallic Warp slam
      this.playTone(hz * 0.5, 0.24, 'triangle', 0.24, t, hz * 0.34, 0.2);
      // Cursed tritone saw bite
      this.playTone(hz, 0.32, 'sawtooth', 0.19, t, hz * 0.92, 0.4);
      // High dissonant metallic harmonic ring
      this.playTone(hz * 2.83, 0.19, 'square', 0.065, t, hz * 2.65, 0.18);
      // Warp rift static crackle per cell
      this.playNoiseBurst(0.11, 0.17, t, 1450 + idx * 320, 'bandpass');
    });

    // 3. Final ominous tritone dread swell after all 3 stars lock in
    this.playTone(92.5, 0.54, 'sawtooth', 0.17, 0.25, 65.41, 0.5);
    this.playTone(130.81, 0.52, 'sawtooth', 0.14, 0.25, 92.5, 0.48);
    this.playNoiseBurst(0.32, 0.12, 0.24, 620, 'bandpass');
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

  /** Heavy Mechanicus brass-and-iron cogwheel disengage, ratchet teeth ticks, and detent lock clack */
  public playCogwheelTurn(
    steps: number = 2,
    direction: 1 | -1 = 1,
    durationMs: number = 650
  ): boolean {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running' || this.sfxVolume <= 0.001) return false;

    const clampedSteps = Math.max(1, Math.min(8, Math.round(steps)));
    const totalSec = Math.max(0.28, Math.min(1.6, durationMs / 1000));
    const dirPitch = direction > 0 ? 1.0 : 0.87;

    // 1. Initial cast-iron clutch / pawl release thump
    this.playTone(96 * dirPitch, 0.085, 'triangle', 0.072, 0, 48 * dirPitch, 0.2);
    this.playNoiseBurst(0.055, 0.058, 0, 640 * dirPitch, 'bandpass', 0.006, 2.2);

    // 2. Subtle metallic grinding hum while the massive brass teeth mesh
    this.playNoiseBurst(
      totalSec * 0.86,
      0.026,
      0.03,
      (direction > 0 ? 410 : 340),
      'bandpass',
      0.05,
      3.4
    );

    // 3. Discrete tooth-by-tooth ratchet ticks matching the heavy ease-out curve
    for (let i = 0; i < clampedSteps; i++) {
      // Ease-out spacing: ticks start crisper, then slow slightly as the gear settles
      const u = (i + 0.55) / (clampedSteps + 0.25);
      const t = totalSec * (1 - Math.pow(1 - u, 1.45)) * 0.9;
      const tickPitch = (860 + (i % 2) * 145 + (direction > 0 ? 60 : -50)) * (0.96 + Math.random() * 0.08);
      const tickVol = 0.052 + (i === clampedSteps - 1 ? 0.014 : 0);

      // Crisp brass tooth click
      this.playNoiseBurst(0.022, tickVol, t, 2100 * dirPitch, 'bandpass', 0.003, 4.2);
      // Resonant iron pawl ping
      this.playTone(tickPitch, 0.036, 'triangle', tickVol * 0.65, t, tickPitch * 0.68, 0.15);
      // Tiny sub-knock coupling to heavy chassis
      this.playTone(132 * dirPitch, 0.042, 'sine', 0.034, t, 64, 0.18);
    }

    // 4. Final heavy detent lock-in clack as the gear catches its pawl
    const lockAt = Math.max(0.08, totalSec * 0.92);
    this.playNoiseBurst(0.045, 0.082, lockAt, 1320 * dirPitch, 'bandpass', 0.004, 2.8);
    this.playNoiseBurst(0.02, 0.055, lockAt + 0.004, 3400, 'highpass', 0.002, 1.8);
    this.playTone(148 * dirPitch, 0.095, 'triangle', 0.068, lockAt, 56, 0.2);
    this.playTone(540 * dirPitch, 0.06, 'sine', 0.028, lockAt + 0.003, 390 * dirPitch, 0.2);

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
    this.playTone(86, lethal ? 0.48 : 0.28, 'sine', 0.26, 0, 32);
    // Crisp high impact transient crack
    this.playNoiseBurst(lethal ? 0.24 : 0.14, 0.24, 0.01, 1450, 'bandpass');
    // Sharp dissonant downward warning tones
    this.playTone(392, 0.18, 'square', 0.14, 0.03, 220);
    this.playTone(277.18, 0.24, 'sawtooth', 0.16, 0.11, 146.83);
    if (lethal) {
      this.playTone(146.83, 0.65, 'sawtooth', 0.22, 0.22, 65.41);
    }
  }

  /** Terrifying, chest-crushing Warp slash + cursed doom-bell + dying heartbeat for 3 Chaos Stars HP punishment */
  public playSixHpDamage(lethal: boolean = false) {
    if (this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.duckBgm(lethal ? 2150 : 1450);

    // 1. Chest-crushing distorted sub-impact + reality-rending sweep
    try {
      const now = ctx.currentTime;
      const impactSub = ctx.createOscillator();
      const gritOsc = ctx.createOscillator();
      const shaper = ctx.createWaveShaper();
      const lowpass = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      const samples = 256;
      const curve = new Float32Array(samples);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = ((1 + 24) * x) / (1 + 24 * Math.abs(x));
      }
      shaper.curve = curve;
      shaper.oversample = '2x';

      impactSub.type = 'sine';
      impactSub.frequency.setValueAtTime(128, now);
      impactSub.frequency.exponentialRampToValueAtTime(24, now + (lethal ? 0.72 : 0.48));

      gritOsc.type = 'sawtooth';
      gritOsc.frequency.setValueAtTime(98, now);
      gritOsc.frequency.exponentialRampToValueAtTime(28, now + (lethal ? 0.68 : 0.44));

      lowpass.type = 'lowpass';
      lowpass.Q.setValueAtTime(3.2, now);
      lowpass.frequency.setValueAtTime(1800, now);
      lowpass.frequency.exponentialRampToValueAtTime(140, now + (lethal ? 0.68 : 0.46));

      const vol = Math.max(0.0001, (lethal ? 0.34 : 0.29) * this.sfxVolume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (lethal ? 0.76 : 0.52));

      gritOsc.connect(shaper);
      shaper.connect(lowpass);
      impactSub.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);

      impactSub.start(now);
      gritOsc.start(now);
      impactSub.stop(now + 0.8);
      gritOsc.stop(now + 0.8);
    } catch {
      // Fallback safely
    }

    // 2. Twin diagonal Warp claw-rift slashes (razor-sharp noise tears)
    this.playNoiseBurst(0.18, 0.3, 0.005, 2400, 'bandpass');
    this.playNoiseBurst(0.22, 0.26, 0.065, 1180, 'bandpass');
    this.playNoiseBurst(0.28, 0.2, 0.13, 520, 'lowpass');

    // 3. Cursed dissonant Doom-Bell toll (tritone + minor-second metallic cathedral partials)
    this.playTone(138.59, lethal ? 1.15 : 0.78, 'sawtooth', 0.2, 0.02, 128.0, 0.35);
    this.playTone(196.0, lethal ? 1.05 : 0.72, 'triangle', 0.18, 0.025, 185.0, 0.3);
    this.playTone(293.66, 0.56, 'square', 0.11, 0.03, 277.18, 0.22);
    this.playTone(415.3, 0.42, 'sine', 0.11, 0.035, 392.0, 0.2);

    // 4. Visceral dying heartbeat double-thump (lub-DUB)
    this.playTone(68, 0.14, 'sine', 0.24, 0.29, 34, 0.18);
    this.playTone(76, 0.2, 'sine', 0.28, 0.45, 28, 0.22);
    this.playNoiseBurst(0.08, 0.09, 0.45, 240, 'lowpass');

    // 5. Lethal execution abyssal drone & fading third heartbeat
    if (lethal) {
      this.playTone(73.42, 1.1, 'sawtooth', 0.24, 0.22, 32.7, 0.55);
      this.playTone(103.83, 0.95, 'sawtooth', 0.16, 0.26, 46.25, 0.45);
      this.playTone(58, 0.28, 'sine', 0.22, 0.78, 24, 0.25);
    }
  }

  /** Organic biological SFX for Tyranids Swarm Cloning (mitosis tendril growth + cocoon hatch) */
  public playTyranidsClone(phase: 'charge' | 'resolve', count: number = 1) {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const clamped = Math.max(1, Math.min(4, count));

    if (phase === 'charge') {
      this.duckBgm(820);
      // 1. Low alien Hive-Mind bio-heartbeat (double sub-pulse)
      this.playTone(68, 0.19, 'sine', 0.22, 0, 38);
      this.playTone(76, 0.22, 'sine', 0.25, 0.22, 34);
      // 2. Wet synaptic hyphae growth / ascending biological squelch
      this.playNoiseBurst(0.28, 0.12, 0.02, 760, 'bandpass');
      this.playNoiseBurst(0.32, 0.13, 0.2, 1380, 'bandpass');
      this.playTone(145, 0.48, 'triangle', 0.12, 0.03, 390);
      this.playTone(218, 0.42, 'sine', 0.085, 0.12, 540);
      // 3. Rapid skittering chitin spore ticks traveling down tendrils
      for (let i = 0; i < Math.min(6, clamped * 2 + 1); i++) {
        this.playNoiseBurst(0.028, 0.085, 0.06 + i * 0.075, 2900 + i * 320, 'highpass');
      }
      return;
    }

    // phase === 'resolve': pressurized chrysalis hatch + bio-acid fizz + alien Hive resonance
    this.duckBgm(980);
    // 1. Organic membrane burst thump
    this.playTone(132, 0.24, 'triangle', 0.25, 0, 48);
    this.playNoiseBurst(0.16, 0.2, 0, 1650, 'bandpass');
    // 2. Acidic spore sizzle radiating outward
    this.playNoiseBurst(0.34, 0.11, 0.04, 4100, 'highpass');
    // 3. Staggered wet hatch pops scaled by clone count
    for (let i = 0; i < clamped; i++) {
      const t = i * 0.065;
      const startFreq = 260 + i * 65;
      this.playTone(startFreq, 0.13, 'sine', 0.16, t, startFreq * 1.95);
      this.playNoiseBurst(0.05, 0.1, t + 0.015, 2300 + i * 360, 'bandpass');
    }
    // 4. Bioluminescent Hive-Mind harmonic swell (eerily triumphant)
    const chord = [233.08, 293.66, 349.23, 466.16];
    chord.forEach((freq, idx) => {
      this.playTone(freq, 0.56, 'sawtooth', 0.045, 0.04 + idx * 0.025, freq * 1.015, 0.36);
    });
    this.playTone(587.33, 0.42, 'sine', 0.09, 0.09, 698.46, 0.3);
  }

  /** Heavy-caliber Ork Big Shoota / Deffgun autocannon blast with chest-thumping sub punch, gunpowder boom & brass casing ping */
  public playOrksDakkaShot(isWaaagh: boolean = false, brokeLock: boolean = false) {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.duckBgm(260);
    const jitter = 0.92 + Math.random() * 0.16;

    // 1. Chest-thumping sub-bass autocannon punch (120Hz -> 26Hz sine/triangle drop)
    this.playTone(
      (isWaaagh ? 132 : 118) * jitter,
      isWaaagh ? 0.16 : 0.135,
      'sine',
      isWaaagh ? 0.42 : 0.36,
      0,
      isWaaagh ? 24 : 28
    );
    this.playTone(
      (isWaaagh ? 168 : 152) * jitter,
      isWaaagh ? 0.13 : 0.105,
      'triangle',
      isWaaagh ? 0.30 : 0.25,
      0,
      36
    );

    // 2. Brutal distorted Ork gun-breech mechanical slam & barrel growl
    this.playTone(
      (isWaaagh ? 215 : 192) * jitter,
      isWaaagh ? 0.12 : 0.095,
      'sawtooth',
      isWaaagh ? 0.28 : 0.23,
      0,
      44
    );
    this.playTone(
      (isWaaagh ? 345 : 310) * jitter,
      0.048,
      'square',
      isWaaagh ? 0.16 : 0.13,
      0,
      82
    );

    // 3. Explosive low-mid gunpowder cannon boom + supersonic muzzle whip crack
    this.playNoiseBurst(
      isWaaagh ? 0.145 : 0.12,
      isWaaagh ? 0.40 : 0.34,
      0,
      (isWaaagh ? 520 : 590) * jitter,
      'lowpass'
    );
    this.playNoiseBurst(
      isWaaagh ? 0.095 : 0.075,
      isWaaagh ? 0.30 : 0.25,
      0,
      1580 * jitter,
      'bandpass'
    );
    this.playNoiseBurst(
      0.042,
      isWaaagh ? 0.22 : 0.18,
      0.005,
      3400 * jitter,
      'highpass'
    );

    // 4. Heavy spinning brass casing metallic clink
    const clinkDelay = 0.048 + Math.random() * 0.025;
    this.playTone(2480 * jitter, 0.05, 'sine', 0.052, clinkDelay, 1920 * jitter);
    this.playTone(3120 * jitter, 0.036, 'triangle', 0.032, clinkDelay + 0.012, 2380 * jitter);

    // 5. Overcharged WAAAGH! dual-barrel electric zap crackle
    if (isWaaagh) {
      this.playNoiseBurst(0.065, 0.20, 0.022, 4200 * jitter, 'highpass');
      this.playTone(96 * jitter, 0.14, 'sawtooth', 0.18, 0.018, 32);
    }

    if (brokeLock) {
      // Explosive iron chain/lock shatter crunch
      this.playTone(92, 0.22, 'sawtooth', 0.30, 0.015, 26);
      this.playNoiseBurst(0.22, 0.32, 0.018, 2500, 'highpass');
      this.playTone(540, 0.16, 'square', 0.18, 0.02, 150);
      this.playTone(1240, 0.12, 'triangle', 0.14, 0.04, 410);
    }
  }

  /** Comic-brutal Ork gun jam: metallic rattle -> sputtering steam hiss -> smoky backfire BOOM + bent spring twang */
  public playOrksMisfire() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.duckBgm(1050);
    // 1. Rapid dry jammed bolt clanks
    this.playTone(340, 0.045, 'square', 0.15, 0, 180);
    this.playNoiseBurst(0.03, 0.13, 0, 2900, 'bandpass');
    this.playTone(290, 0.045, 'square', 0.14, 0.075, 140);
    this.playNoiseBurst(0.03, 0.13, 0.075, 2500, 'bandpass');
    // 2. Pressure hiss right before backfire
    this.playNoiseBurst(0.14, 0.11, 0.15, 3800, 'highpass');
    // 3. Smoky backfire BOOM!
    this.playTone(118, 0.36, 'sawtooth', 0.26, 0.24, 34);
    this.playNoiseBurst(0.28, 0.26, 0.24, 680, 'lowpass');
    this.playNoiseBurst(0.18, 0.16, 0.26, 1750, 'bandpass');
    // 4. Cartoon-industrial bent barrel spring wobble
    this.playTone(245, 0.34, 'triangle', 0.1, 0.34, 92);
    this.playTone(195, 0.28, 'sine', 0.08, 0.42, 74);
  }

  /** Thunderous Orks WAAAGH! warhorn, stomping mob drums, green scrap-lightning cracks & crowd roar */
  public playOrksWaaagh() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.duckBgm(1650);
    // 1. Warboss guttural brass horn blast (D2 + A2 + D3 gritty sawtooth chord)
    this.playTone(73.42, 0.92, 'sawtooth', 0.24, 0, 69.3, 0.42);
    this.playTone(110.0, 0.88, 'sawtooth', 0.18, 0.03, 103.8, 0.42);
    this.playTone(146.83, 0.82, 'sawtooth', 0.14, 0.06, 138.6, 0.36);
    // 2. Mob battle-cry filtered noise roar swelling in
    this.playNoiseBurst(0.55, 0.22, 0.04, 620, 'bandpass');
    this.playNoiseBurst(0.45, 0.16, 0.16, 1180, 'bandpass');
    // 3. Stomping war-drums beat
    for (let i = 0; i < 4; i++) {
      const t = i * 0.14;
      this.playTone(95 + (i % 2) * 14, 0.16, 'triangle', 0.24, t, 36);
      this.playNoiseBurst(0.06, 0.14, t, 900, 'lowpass');
    }
    // 4. Jagged electric scrap-lightning snaps
    this.playNoiseBurst(0.11, 0.18, 0.12, 4200, 'highpass');
    this.playNoiseBurst(0.12, 0.16, 0.34, 3800, 'highpass');
    this.playNoiseBurst(0.15, 0.18, 0.52, 4500, 'highpass');
    // 5. Final triumphant scrap-clang accent
    this.playTone(293.66, 0.38, 'square', 0.09, 0.48, 220, 0.32);
  }

  /** Quick wet bubbling + acidic chime when Nurgle's poisoned HP bar regenerates +5 HP on hit */
  public playNurglePoisonRegen() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.playTone(196.0, 0.14, 'sine', 0.14, 0, 392.0);
    this.playTone(293.66, 0.18, 'triangle', 0.11, 0.05, 587.33);
    this.playNoiseBurst(0.11, 0.08, 0.02, 1280, 'bandpass');
    this.playTone(587.33, 0.24, 'sine', 0.08, 0.11, 659.25);
  }

  /** Bespoke audio cues for Tzeentch, Nurgle, Khorne, Slaanesh & Chaos Undivided mechanics */
  public playChaosFx(
    kind:
      | 'tzeentch_rearrange'
      | 'tzeentch_flux'
      | 'nurgle_spread'
      | 'nurgle_sevenfold'
      | 'khorne_laugh'
      | 'khorne_axe_slam'
      | 'slaanesh_encore'
      | 'slaanesh_perfection'
      | 'chaos_undivided',
    tier: number = 0,
  ) {
    if (this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const isGrossNurgle = kind === 'nurgle_spread' && tier >= 3;
    this.duckBgm(
      kind === 'khorne_axe_slam' ||
        kind === 'khorne_laugh' ||
        kind === 'nurgle_sevenfold' ||
        isGrossNurgle
        ? 1250
        : 880,
    );

    switch (kind) {
      case 'tzeentch_rearrange': {
        // Swirling prismatic Warp vortex + crystalline clockwork snap
        this.playNoiseBurst(0.36, 0.14, 0, 2200, 'bandpass');
        const notes = [329.63, 466.16, 622.25, 880, 1174.66];
        notes.forEach((f, i) => {
          this.playTone(f, 0.24, 'sine', 0.11, i * 0.055, f * 1.12);
        });
        this.playTone(146.83, 0.45, 'triangle', 0.16, 0.08, 293.66);
        this.playNoiseBurst(0.14, 0.16, 0.34, 4200, 'highpass');
        break;
      }
      case 'tzeentch_flux': {
        // Ascending sorcerous rune chime + crystalline rank-up burst
        this.playNoiseBurst(0.22, 0.11, 0, 3100, 'bandpass');
        this.playTone(261.63, 0.22, 'triangle', 0.12, 0, 523.25);
        this.playTone(392.0, 0.26, 'sine', 0.11, 0.08, 783.99);
        this.playTone(587.33, 0.34, 'sine', 0.12, 0.2, 1174.66);
        this.playTone(1046.5, 0.38, 'triangle', 0.09, 0.28, 1318.5);
        break;
      }
      case 'nurgle_spread': {
        // 1. Wet viscous mucus squelch + bubbling cauldron gurgle
        this.playNoiseBurst(isGrossNurgle ? 0.34 : 0.26, isGrossNurgle ? 0.16 : 0.12, 0, 580, 'bandpass');
        this.playTone(isGrossNurgle ? 92 : 110, isGrossNurgle ? 0.34 : 0.22, 'sine', isGrossNurgle ? 0.21 : 0.16, 0, 46);

        // 2. Swelling -> wet POPPING pustule bursts
        const popOffsets = isGrossNurgle ? [0.04, 0.12, 0.21, 0.3, 0.41] : [0.04, 0.14, 0.24];
        popOffsets.forEach((t, i) => {
          this.playTone(165 + i * 48, 0.095, 'sine', isGrossNurgle ? 0.16 : 0.13, t, 420 + i * 75);
          this.playNoiseBurst(0.06, isGrossNurgle ? 0.13 : 0.09, t + 0.015, 1050 + i * 260, 'bandpass');
        });

        // 3. Tier 6+ Bio-Horror: Sweeping wet flesh-squelch + buzzing Nurgle Plague Fly swarm!
        if (isGrossNurgle) {
          try {
            const now = ctx.currentTime;
            // Sticky high-Q sweeping mucus-rip squelch
            const bufLen = Math.floor(ctx.sampleRate * 0.42);
            const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) {
              data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buf;
            const squelchFilter = ctx.createBiquadFilter();
            squelchFilter.type = 'bandpass';
            squelchFilter.Q.setValueAtTime(6.8, now);
            squelchFilter.frequency.setValueAtTime(220, now);
            squelchFilter.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
            squelchFilter.frequency.exponentialRampToValueAtTime(260, now + 0.38);

            const squelchGain = ctx.createGain();
            const sv = Math.max(0.0001, 0.22 * this.sfxVolume);
            squelchGain.gain.setValueAtTime(0.0001, now);
            squelchGain.gain.linearRampToValueAtTime(sv, now + 0.03);
            squelchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
            noise.connect(squelchFilter);
            squelchFilter.connect(squelchGain);
            squelchGain.connect(ctx.destination);
            noise.start(now);

            // Detuned insectoid Plague Fly Swarm buzz (narrow nasal bandpass)
            const fly1 = ctx.createOscillator();
            const fly2 = ctx.createOscillator();
            const flyFilter = ctx.createBiquadFilter();
            const flyGain = ctx.createGain();
            fly1.type = 'sawtooth';
            fly2.type = 'sawtooth';
            fly1.frequency.setValueAtTime(188, now + 0.08);
            fly1.frequency.linearRampToValueAtTime(224, now + 0.36);
            fly1.frequency.linearRampToValueAtTime(172, now + 0.72);
            fly2.frequency.setValueAtTime(199, now + 0.08);
            fly2.frequency.linearRampToValueAtTime(237, now + 0.38);
            fly2.frequency.linearRampToValueAtTime(181, now + 0.72);

            flyFilter.type = 'bandpass';
            flyFilter.frequency.setValueAtTime(1750, now + 0.08);
            flyFilter.Q.setValueAtTime(4.5, now + 0.08);

            const fv = Math.max(0.0001, 0.085 * this.sfxVolume);
            flyGain.gain.setValueAtTime(0.0001, now + 0.08);
            flyGain.gain.linearRampToValueAtTime(fv, now + 0.18);
            flyGain.gain.linearRampToValueAtTime(fv * 0.85, now + 0.52);
            flyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);

            fly1.connect(flyFilter);
            fly2.connect(flyFilter);
            flyFilter.connect(flyGain);
            flyGain.connect(ctx.destination);
            fly1.start(now + 0.08);
            fly2.start(now + 0.08);
            fly1.stop(now + 0.78);
            fly2.stop(now + 0.78);
          } catch {
            // Safe fallback
          }
        }
        break;
      }
      case 'nurgle_sevenfold': {
        // Deep tolling plague bell (7th chord resonance) + billowing wet toxic surge + pustule pops
        this.playTone(73.42, 0.88, 'sawtooth', 0.22, 0, 62.0, 0.36);
        this.playTone(146.83, 0.76, 'triangle', 0.18, 0.02, 136.0, 0.38);
        this.playTone(220.0, 0.65, 'sine', 0.13, 0.04, 207.65);
        this.playNoiseBurst(0.48, 0.18, 0.04, 560, 'lowpass');
        this.playNoiseBurst(0.32, 0.14, 0.16, 1380, 'bandpass');
        [0.08, 0.18, 0.29, 0.42].forEach((t, i) => {
          this.playTone(180 + i * 55, 0.09, 'sine', 0.14, t, 460 + i * 70);
        });
        break;
      }
      case 'khorne_laugh': {
        // Ominous 4-beat demonic brass/iron laugh ("HA — HA — HA — HA!") dropping in pitch
        const beats = [
          { t: 0.0, f: 146.83 },
          { t: 0.23, f: 130.81 },
          { t: 0.46, f: 116.54 },
          { t: 0.69, f: 98.0 },
        ];
        beats.forEach(({ t, f }) => {
          this.playTone(f, 0.18, 'sawtooth', 0.22, t, f * 0.78, 0.34);
          this.playTone(f * 2.02, 0.14, 'square', 0.09, t + 0.01, f * 1.45, 0.38);
          this.playNoiseBurst(0.11, 0.16, t, 780, 'bandpass');
        });
        // Metallic coin drain shimmer + crimson free-spin chime
        [0.14, 0.32, 0.52, 0.74].forEach((t, i) => {
          this.playTone(1480 - i * 140, 0.11, 'triangle', 0.08, t, 1120 - i * 110);
        });
        this.playTone(587.33, 0.36, 'sine', 0.11, 0.86, 880);
        break;
      }
      case 'khorne_axe_slam': {
        // Phase 1: Revving Chain-Greataxe wind-up rumble
        this.playTone(62, 0.48, 'sawtooth', 0.18, 0, 140, 0.32);
        this.playNoiseBurst(0.38, 0.16, 0.08, 1200, 'bandpass');
        // Phase 2: Whoosh drop + colossal sub-bass war-axe impact SLAM!
        this.playNoiseBurst(0.16, 0.24, 0.42, 2600, 'bandpass');
        this.playTone(125, 0.72, 'sawtooth', 0.34, 0.56, 28, 0.28);
        this.playTone(65.41, 0.85, 'triangle', 0.32, 0.56, 24);
        // Shattering steel/stone/bone burst
        this.playNoiseBurst(0.28, 0.32, 0.56, 3600, 'highpass');
        this.playNoiseBurst(0.4, 0.26, 0.58, 1100, 'bandpass');
        // Resonant brass blood-horn roar announcing full Red Skull Jackpot
        this.playTone(110, 0.65, 'sawtooth', 0.16, 0.68, 104, 0.36);
        this.playTone(164.81, 0.62, 'sawtooth', 0.13, 0.7, 155.56, 0.38);
        this.playTone(220, 0.58, 'triangle', 0.11, 0.74, 220);
        break;
      }
      case 'slaanesh_encore': {
        // Noise Marine Sonic Blaster bass drop + lush chorus power-chord + crystalline harmonic swell
        this.playTone(92.5, 0.28, 'sawtooth', 0.16, 0, 55, 0.42);
        this.playTone(65.41, 0.34, 'triangle', 0.18, 0.01, 48);
        const chord = [311.13, 392.0, 466.16, 622.25, 932.33];
        chord.forEach((f, i) => {
          this.playTone(f, 0.38, 'sawtooth', 0.068, i * 0.028, f * 1.028, 0.34);
          this.playTone(f * 1.006, 0.32, 'triangle', 0.04, 0.02 + i * 0.028, f * 0.994);
        });
        this.playNoiseBurst(0.22, 0.12, 0.015, 3600, 'bandpass');
        this.playTone(1244.5, 0.32, 'sine', 0.09, 0.1, 1567.98);
        break;
      }
      case 'slaanesh_perfection': {
        // Grand Slaanesh Symphony of Excess (6/12 Peak): velvet sub-bloom + 6-note golden Lydian harp cascade + choir halo
        this.playTone(73.42, 0.58, 'triangle', 0.18, 0, 98.0);
        this.playTone(146.83, 0.52, 'sawtooth', 0.09, 0.02, 196.0, 0.26);
        const arp = [392.0, 493.88, 587.33, 739.99, 987.77, 1174.66];
        arp.forEach((f, i) => {
          this.playTone(f, 0.48, 'sine', 0.095, i * 0.044, f * 1.008);
          this.playTone(f * 2, 0.28, 'triangle', 0.042, i * 0.044 + 0.01, f * 2.01);
        });
        this.playTone(1479.98, 0.5, 'sine', 0.075, 0.26, 1567.98);
        this.playNoiseBurst(0.28, 0.09, 0.12, 5600, 'highpass');
        break;
      }
      case 'chaos_undivided': {
        // Ominous void-gold Eight-Pointed Star resonance uniting all four Chaos tones
        this.playTone(65.41, 0.72, 'sawtooth', 0.2, 0, 58.27, 0.36);
        [196.0, 233.08, 293.66, 369.99].forEach((f, i) => {
          this.playTone(f, 0.52, 'triangle', 0.085, i * 0.05, f * 1.01);
        });
        this.playNoiseBurst(0.26, 0.15, 0.08, 2800, 'bandpass');
        this.playTone(587.33, 0.44, 'sine', 0.085, 0.22, 440);
        break;
      }
    }
  }

  /** Ascending harmonic chime when Slaanesh Ecstasy stacks climb (1→6→12), blooming into a golden chord at sacred 6 & 12 */
  playSlaaneshEcstasyGain(level: number, maxLevel = 6) {
    if (this.muted) return;
    // Sensual Lydian ascending scale across 12 steps
    const scale = [
      392.0, 440.0, 493.88, 554.37, 587.33, 659.25,
      739.99, 783.99, 880.0, 987.77, 1108.73, 1174.66,
    ];
    const idx = Math.max(0, Math.min(scale.length - 1, Math.round(level) - 1));
    const root = scale[idx];
    const isPeak = level === 6 || level >= 12 || level >= maxLevel;

    // Velvet harmonic pluck + airy shimmer
    this.playTone(root, 0.24, 'sine', 0.085, 0, root * 1.012);
    this.playTone(root * 1.5, 0.22, 'triangle', 0.055, 0.04, root * 1.515);
    this.playNoiseBurst(0.09, 0.045, 0.02, 4600, 'highpass');

    if (isPeak) {
      // Ecstatic golden peak resonance chord at Sacred 6 or 12
      this.playTone(root * 0.5, 0.42, 'triangle', 0.1, 0.02, root * 0.505);
      this.playTone(root * 1.25, 0.36, 'sine', 0.075, 0.06, root * 1.26);
      this.playTone(root * 2.0, 0.38, 'sine', 0.08, 0.1, root * 2.02);
    }
  }

  /** Heavy crimson Inquisitorial wax seal stamp + boss avatar pixel shatter */
  playInquisitorialSeal() {
    if (this.muted) return;
    // Heavy wax-stamp thud
    this.playTone(135, 0.16, 'sawtooth', 0.26, 0, 42, 0.42);
    this.playTone(68, 0.36, 'triangle', 0.28, 0.02, 28);
    this.playNoiseBurst(0.14, 0.24, 0.01, 900, 'lowpass');
    // Pixel armor shatter crunch slightly after impact
    this.playNoiseBurst(0.22, 0.18, 0.09, 2600, 'highpass');
    [740, 587, 466, 370].forEach((f, idx) => {
      this.playTone(f, 0.11, 'square', 0.075, 0.09 + idx * 0.03, f * 0.68);
    });
    // Solemn Imperial brass confirmation chord
    [220, 277.18, 329.63, 440].forEach((f, idx) => {
      this.playTone(f, 0.38, 'triangle', 0.07, 0.16 + idx * 0.025, f * 1.005);
    });
  }

  /** Crisp emerald light-beam chimes for early payoff tickets flying to header */
  playTicketFlight(count = 4) {
    if (this.muted) return;
    const notes = [659.25, 783.99, 987.77, 1174.66, 1318.51];
    const total = Math.max(2, Math.min(5, count));
    for (let i = 0; i < total; i++) {
      const f = notes[i % notes.length];
      this.playTone(f, 0.22, 'sine', 0.09, i * 0.065, f * 1.12);
      this.playTone(f * 2, 0.14, 'triangle', 0.035, i * 0.065 + 0.02, f * 2.08);
    }
  }

  /** Colossal Orbital Exterminatus beam strike for 15-cell Jackpot */
  playExterminatusBeam(isOmega = false) {
    if (this.muted) return;
    // Brief orbital lance charge sweep
    this.playTone(180, 0.16, 'sawtooth', 0.14, 0, isOmega ? 1180 : 880, 0.28);
    // Thunderous beam column impact
    this.playTone(72, 0.85, 'sawtooth', 0.28, 0.12, 34, 0.45);
    this.playTone(110, 0.72, 'square', 0.18, 0.12, 48, 0.35);
    this.playNoiseBurst(0.45, 0.24, 0.12, 1800, 'bandpass');
    this.playNoiseBurst(0.32, 0.18, 0.14, 4200, 'highpass');
    // Gothic cathedral brass fanfare
    const fanfare = isOmega
      ? [293.66, 369.99, 440, 587.33, 880]
      : [261.63, 329.63, 392, 523.25];
    fanfare.forEach((f, idx) => {
      this.playTone(f, 0.56, 'triangle', 0.1, 0.16 + idx * 0.045, f * 1.01);
    });
  }

  /** Razor-sharp Raven Guard Lightning Claw slashes (upgrades to Shadow-Step Twin X-Cross Execution at Tier 6+) */
  playAmbushSlash(isElite: boolean = false) {
    if (this.muted || this.sfxVolume <= 0.001) return;

    if (!isElite) {
      [0, 0.065, 0.13].forEach((offset, idx) => {
        const startFreq = 1650 + idx * 240;
        this.playTone(startFreq, 0.13, 'sawtooth', 0.11, offset, 280 + idx * 60, 0.32);
        this.playNoiseBurst(0.11, 0.18, offset, 3600 + idx * 500, 'highpass');
      });
      // Crisp lethal impact punch
      this.playTone(118, 0.24, 'triangle', 0.2, 0.16, 48);
      return;
    }

    // ── TIER 6+ ẨN SÁT PHỤC KÍCH: SHADOW-STEP ECLIPSE & TWIN X-CROSS EXECUTION ──
    this.duckBgm(1300);

    // 1. Deep shadow-step eclipse vacuum whoosh as the raven wings unfurl
    this.playNoiseBurst(0.22, 0.18, 0, 520, 'bandpass');
    this.playTone(145, 0.26, 'sine', 0.2, 0, 44, 0.3);

    // 2. Volley 1: Three razor steel-plasma diagonal slashes
    [0.035, 0.085, 0.135].forEach((offset, idx) => {
      const startFreq = 1820 + idx * 280;
      this.playTone(startFreq, 0.14, 'sawtooth', 0.12, offset, 320 + idx * 70, 0.3);
      this.playNoiseBurst(0.11, 0.2, offset, 4100 + idx * 550, 'highpass');
    });

    // 3. Volley 2: Counter-Cross X-Execution slashes (higher harmonic shimmer!)
    [0.24, 0.285, 0.33, 0.37].forEach((offset, idx) => {
      const startFreq = 2250 + idx * 310;
      this.playTone(startFreq, 0.16, 'sawtooth', 0.13, offset, 440 + idx * 80, 0.28);
      this.playTone(startFreq * 1.5, 0.12, 'triangle', 0.065, offset, 680 + idx * 90, 0.2);
      this.playNoiseBurst(0.12, 0.22, offset, 4800 + idx * 600, 'highpass');
    });

    // 4. Center X-intersection sub-bass detonation + crystalline assassin blade-sheathe chime
    this.playTone(118, 0.36, 'sine', 0.28, 0.31, 32, 0.25);
    this.playTone(164.81, 0.28, 'triangle', 0.18, 0.31, 55, 0.2);
    // Razor-clean moonlight steel ring (C#6 -> G#6 -> C#7)
    this.playTone(1108.73, 0.42, 'sine', 0.085, 0.34, 1114, 0.18);
    this.playTone(1661.22, 0.46, 'sine', 0.075, 0.38, 1672, 0.16);
    this.playTone(2217.46, 0.52, 'triangle', 0.055, 0.42, 2226, 0.15);
  }

  /** Aeldari Divination: violet-gold rune thunder (CRIT) or pale frosted crystal crack (miss) */
  playAeldariFortune(isCrit: boolean) {
    if (this.muted) return;
    if (isCrit) {
      // Mystic rune lightning bolt + resonant Eldar chime
      this.playNoiseBurst(0.18, 0.2, 0, 3200, 'bandpass');
      this.playTone(1120, 0.16, 'sawtooth', 0.12, 0, 290, 0.3);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        this.playTone(f, 0.38, 'sine', 0.09, 0.05 + idx * 0.04, f * 1.015);
      });
    } else {
      // Pale frosted glass crack / fate fracture
      this.playNoiseBurst(0.14, 0.14, 0, 5200, 'highpass');
      [880, 622.25, 415.3].forEach((f, idx) => {
        this.playTone(f, 0.14, 'triangle', 0.07, idx * 0.045, f * 0.86);
      });
    }
  }

  /** Heavy forged iron chain links whipping, rattling, slamming & bolting onto Boss-locked cells */
  playChainLockSlam(cellCount = 1, fast = false) {
    if (this.muted) return;
    const count = Math.max(1, Math.min(4, cellCount));
    const stepDelay = fast ? 0.036 : 0.068;

    for (let i = 0; i < count; i++) {
      const t0 = i * stepDelay;
      const volScale = i === 0 ? 1 : 0.78;

      // 1) Rapid metallic chain link rattle as iron whips across cell
      this.playNoiseBurst(0.065, 0.11 * volScale, t0, 3200, 'bandpass');
      [1720, 2410, 3080, 2690].forEach((freq, k) => {
        this.playTone(
          freq + i * 75,
          0.042,
          'triangle',
          0.042 * volScale,
          t0 + k * (fast ? 0.011 : 0.018),
          freq * 0.88
        );
      });

      // 2) Heavy crossed-chain iron anvil slam (sub thud + resonant steel ring)
      const slamT = t0 + (fast ? 0.055 : 0.095);
      this.playNoiseBurst(0.08, 0.17 * volScale, slamT, 1850, 'bandpass');
      this.playTone(175, 0.15, 'square', 0.14 * volScale, slamT, 52, 0.32);
      this.playTone(590 + i * 28, 0.16, 'triangle', 0.075 * volScale, slamT, 440);
      this.playTone(935 + i * 42, 0.12, 'sine', 0.045 * volScale, slamT + 0.005, 860);

      // 3) Heavy gothic padlock bolt clunking shut
      const boltT = t0 + (fast ? 0.088 : 0.145);
      this.playNoiseBurst(0.038, 0.12 * volScale, boltT, 4200, 'highpass');
      this.playTone(1240, 0.055, 'square', 0.055 * volScale, boltT, 390, 0.25);
    }
  }

  /** Locked iron chains bursting into fiery sparks (Khorne / Orks / Eisenhorn) */
  playChainLockShatter() {
    if (this.muted) return;
    this.playNoiseBurst(0.18, 0.2, 0, 3400, 'highpass');
    this.playTone(320, 0.14, 'sawtooth', 0.15, 0, 95, 0.36);
    [820, 1140, 1480].forEach((f, idx) => {
      this.playTone(f, 0.12, 'triangle', 0.075, idx * 0.03, f * 0.72);
    });
  }

  /** Ceramite shield shatter (+ Khorne blood skull toll when shattered by Khorne Cấm Giáp) */
  playShieldShatter(isKhorne = false) {
    if (this.muted) return;
    this.playNoiseBurst(0.2, 0.2, 0, 3100, 'highpass');
    this.playTone(240, 0.2, 'sawtooth', 0.18, 0, 62, 0.4);
    [680, 510, 340].forEach((f, idx) => {
      this.playTone(f, 0.13, 'square', 0.075, idx * 0.035, f * 0.65);
    });
    if (isKhorne) {
      // Resonant brass skull chime
      this.playTone(146.83, 0.42, 'sawtooth', 0.16, 0.08, 110, 0.35);
      this.playTone(587.33, 0.24, 'triangle', 0.08, 0.12, 440);
    }
  }

  /** Crisp golden Balatro/TFT "ting!" when rolling Legendary/Epic/Pinned charm in shop */
  playShopGoldTing() {
    if (this.muted) return;
    this.playTone(1318.51, 0.22, 'sine', 0.095, 0, 1328);
    this.playTone(1975.53, 0.28, 'sine', 0.075, 0.04, 1986);
    this.playTone(2637.02, 0.18, 'triangle', 0.04, 0.075, 2650);
  }

  /** Rank Up rarity-unlock ceremonial chime */
  playRankUnlockFanfare() {
    if (this.muted) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.34, 'triangle', 0.1, idx * 0.06, f * 1.01);
      this.playTone(f * 2, 0.18, 'sine', 0.04, idx * 0.06 + 0.02, f * 2);
    });
  }

  /** Tribute chest intense rattle + golden starburst coin shower */
  playTributeChestBurst() {
    if (this.muted) return;
    // Rapid chest rattle (~240ms)
    for (let i = 0; i < 4; i++) {
      this.playTone(165 + i * 28, 0.05, 'square', 0.09, i * 0.055, 110);
      this.playNoiseBurst(0.04, 0.08, i * 0.055, 1900, 'bandpass');
    }
    // Golden lid burst + coin cascade at 250ms
    const burstNotes = [587.33, 739.99, 880, 1174.66, 1479.98];
    burstNotes.forEach((f, idx) => {
      this.playTone(f, 0.34, 'sine', 0.1, 0.25 + idx * 0.04, f * 1.04);
      this.playTone(f * 1.5, 0.16, 'triangle', 0.045, 0.27 + idx * 0.04, f * 1.55);
    });
    this.playNoiseBurst(0.22, 0.14, 0.25, 4200, 'highpass');
  }

  /** Biologis Magos (6+): Genetic-forge STC upgrade surge + crystalline stamp */
  playBiologisStcUpgrade() {
    if (this.muted) return;
    this.playFilteredTone(220, 0.42, 'sawtooth', 0.11, 0, {
      midFreq: 440,
      endFreq: 660,
      filterType: 'bandpass',
      filterFreq: 1200,
      filterQ: 3.0,
      attackSec: 0.04,
    });
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      this.playTone(f, 0.28, 'triangle', 0.095, 0.14 + idx * 0.045, f * 1.02);
    });
    this.playTone(130, 0.2, 'sine', 0.2, 0.34, 48);
    this.playNoiseBurst(0.12, 0.11, 0.34, 2800, 'highpass');
  }

  /** Thư Viện Astartes (4+): 10-spin psychic lightning strike into XP bar */
  playScholarLightning() {
    if (this.muted) return;
    this.playNoiseBurst(0.18, 0.24, 0, 3200, 'bandpass', 0.005, 1.4);
    this.playTone(1480, 0.16, 'sawtooth', 0.14, 0, 260, 0.25);
    this.playTone(95, 0.26, 'sine', 0.24, 0.03, 38, 0.22);
    [659.25, 987.77, 1318.51].forEach((f, idx) => {
      this.playTone(f, 0.3, 'sine', 0.1, 0.08 + idx * 0.05, f * 1.02);
    });
  }

  /** Thư Viện Astartes (6+): Siphoning forbidden Warp knowledge on 6-6-6 (+1 XP) */
  playScholarWarpSteal() {
    if (this.muted) return;
    this.playFilteredTone(293.66, 0.55, 'sawtooth', 0.11, 0, {
      midFreq: 587.33,
      endFreq: 880,
      filterType: 'bandpass',
      filterFreq: 950,
      filterMidFreq: 2400,
      filterQ: 4.0,
      vibratoRate: 9,
      vibratoDepth: 16,
    });
    [587.33, 739.99, 1174.66].forEach((f, idx) => {
      this.playTone(f, 0.32, 'triangle', 0.085, 0.22 + idx * 0.055, f * 1.03);
    });
  }

  /** Thương Đoàn Rogue (4+): Metallic golden coin launch & spin shimmer */
  playRogueCoinFlip() {
    if (this.muted) return;
    this.playTone(2200, 0.18, 'sine', 0.13, 0, 2960);
    this.playTone(3320, 0.16, 'triangle', 0.08, 0.02, 3520);
    for (let i = 0; i < 6; i++) {
      this.playTone(1650 + (i % 2) * 320, 0.055, 'sine', 0.06, 0.1 + i * 0.11, 1800);
    }
  }

  /** Thương Đoàn Rogue (4+): Coin landing result (Heads = +20% gold fanfare, Tails = dull bronze thud) */
  playRogueCoinResult(isHeads: boolean) {
    if (this.muted) return;
    if (isHeads) {
      this.playTone(1760, 0.18, 'sine', 0.11, 0, 1790);
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
        this.playTone(f, 0.38, 'triangle', 0.11, 0.04 + idx * 0.045, f * 1.01);
        this.playTone(f * 2, 0.22, 'sine', 0.045, 0.06 + idx * 0.045, f * 2);
      });
      this.playNoiseBurst(0.18, 0.12, 0.05, 4400, 'highpass');
    } else {
      this.playTone(180, 0.22, 'triangle', 0.16, 0, 72);
      this.playTone(132, 0.24, 'sine', 0.14, 0.04, 58);
      this.playNoiseBurst(0.08, 0.1, 0, 700, 'lowpass');
    }
  }

  /** Triều Đại Necron (4+): Emerald Gauss laser sweep & atomic disintegration */
  playNecronGaussLaser() {
    if (this.muted) return;
    this.playFilteredTone(110, 0.65, 'sawtooth', 0.16, 0, {
      midFreq: 165,
      endFreq: 78,
      filterType: 'bandpass',
      filterFreq: 680,
      filterMidFreq: 2600,
      filterEndFreq: 420,
      filterQ: 5.5,
      attackSec: 0.03,
    });
    [0.04, 0.18, 0.34, 0.48].forEach((t, idx) => {
      this.playTone(1840 - idx * 210, 0.15, 'square', 0.085, t, 310, 0.25);
      this.playNoiseBurst(0.08, 0.12, t, 3600 - idx * 350, 'bandpass', 0.008, 3.2);
    });
    // Disintegration coin shimmer
    [880, 1174.66, 1479.98].forEach((f, idx) => {
      this.playTone(f, 0.24, 'sine', 0.075, 0.36 + idx * 0.05, f * 1.02);
    });
  }

  /** Adeptus Custodes (4+): Golden pure-relic cathedral radiance fanfare */
  playCustodesRadiance() {
    if (this.muted) return;
    this.playTraitBell(587.33, 0, 0.85, 0.14, 2.002);
    this.playTraitChoir([293.66, 440, 587.33, 880], 0.04, 0.82, 0.14, true);
    [587.33, 880, 1174.66, 1479.98, 1760].forEach((f, idx) => {
      this.playTone(f, 0.46, 'triangle', 0.105, 0.06 + idx * 0.05, f * 1.008);
      this.playTone(f * 2, 0.24, 'sine', 0.045, 0.08 + idx * 0.05, f * 2);
    });
  }

  /** Astra Militarum (4+ / ★15): Whistling Basilisk artillery barrage + thunderous explosions */
  playAstraArtillery(brokeLocks = false) {
    if (this.muted) return;
    // Incoming shell whistle
    this.playTone(1620, 0.26, 'sine', 0.11, 0, 390);
    // Triple shell impacts down the column
    [0.18, 0.30, 0.42].forEach((t, idx) => {
      this.playTone(135 - idx * 12, 0.32, 'sine', 0.26, t, 32, 0.28);
      this.playNoiseBurst(0.22, 0.24, t, 900 - idx * 120, 'lowpass', 0.008, 1.0);
      this.playNoiseBurst(0.11, 0.15, t + 0.01, 2400, 'bandpass', 0.006, 1.6);
    });
    if (brokeLocks) {
      this.playNoiseBurst(0.18, 0.18, 0.26, 3600, 'highpass');
      this.playTone(960, 0.14, 'triangle', 0.08, 0.28, 420);
    }
  }

  /** Ultramarines (4+): Disciplined Oath of Moment Ω stamp */
  playUltramarinesOath() {
    if (this.muted) return;
    this.playTraitBrass([220, 329.63, 440], 0, 0.34, 0.13, 1400, 620);
    this.playTone(880, 0.22, 'triangle', 0.08, 0.04, 885);
  }

  /** Ultramarines (4+): Tactical Ω row free re-roll mechanical sweep */
  playUltramarinesReroll() {
    if (this.muted) return;
    for (let i = 0; i < 5; i++) {
      this.playTone(460 + i * 95, 0.075, 'triangle', 0.095, i * 0.055, 520 + i * 95);
      this.playNoiseBurst(0.035, 0.07, i * 0.055, 2200, 'bandpass');
    }
    this.playTraitBrass([293.66, 440, 587.33], 0.24, 0.42, 0.13, 1600, 740);
  }

  /** Kỵ Sĩ Đế Chế: Imperial Warhorn + Titan 2x2 colossus slam + optional lock shatter / 666 purification */
  playKnightColossusDrop(brokeLocks = false, crushedSixes = false, impactDelaySec = 0.22) {
    if (this.muted) return;
    const hitAt = Math.max(0.05, Math.min(0.45, impactDelaySec));
    this.duckBgm(1050);

    // 0ms: Low Imperial Warhorn (2 sawtooth oscillators D2 73.42Hz + A2 110Hz through 450Hz lowpass)
    this.playFilteredTone(73.42, hitAt + 0.34, 'sawtooth', 0.21, 0, {
      midFreq: 73.42,
      endFreq: 70.5,
      filterType: 'lowpass',
      filterFreq: 450,
      filterEndFreq: 240,
      filterQ: 1.8,
    });
    this.playFilteredTone(110, hitAt + 0.32, 'sawtooth', 0.17, 0.012, {
      midFreq: 110,
      endFreq: 107.5,
      filterType: 'lowpass',
      filterFreq: 450,
      filterEndFreq: 260,
      filterQ: 1.6,
    });

    // Impact frame: Sub-bass Titan slam (110Hz -> 36Hz) + lowpass noise burst + metallic anvil clang
    this.playTone(110, 0.38, 'sine', 0.32, hitAt, 36, 0.3);
    this.playTraitDrum(hitAt, 0.30, 108, 34);
    this.playNoiseBurst(0.26, 0.24, hitAt, 680, 'lowpass', 0.008, 1.1);
    this.playTraitBell(587.33, hitAt + 0.01, 0.46, 0.16, 2.756);
    this.playTone(1320, 0.14, 'triangle', 0.09, hitAt + 0.015, 760);

    // Boss Lock broken under 2x2 colossus
    if (brokeLocks) {
      window.setTimeout(() => {
        if (!this.muted) this.playChainLockShatter();
      }, Math.round(hitAt * 1000) + 35);
    }

    // 666 Mark crushed: deep rumble explosion + short purifying golden bell chime
    if (crushedSixes) {
      this.playTone(84, 0.36, 'sawtooth', 0.18, hitAt + 0.05, 28);
      this.playNoiseBurst(0.24, 0.18, hitAt + 0.06, 520, 'lowpass', 0.01, 1.3);
      this.playTraitBell(880, hitAt + 0.14, 0.48, 0.14, 2.002);
      this.playTone(1174.66, 0.32, 'sine', 0.09, hitAt + 0.18, 1178);
    }
  }

  /** Kỵ Sĩ Đế Chế: Short resonant golden brass/bell chime on colossus-boosted pattern match_hit */
  playKnightHitChime() {
    if (this.muted) return;
    this.playTraitBrass([293.66, 440, 587.33], 0, 0.22, 0.10, 1550, 720);
    this.playTone(880, 0.20, 'triangle', 0.08, 0.02, 886);
    this.playTone(1174.66, 0.16, 'sine', 0.055, 0.04, 1180);
  }

  /**
   * Đạn Psycannon Bạc: High-caliber sanctified sniper rail-exorcism SFX —
   * Auspex precision lock-on -> supersonic whip-crack + sub-bass boom + sterling-silver bell resonance + Chaos crystal shatter!
   */
  playSilverBulletSnipe(
    targetCount = 1,
    resolveDelaySec = 0.48,
    staggerSec = 0.23
  ) {
    if (this.muted) return;
    const count = Math.max(1, Math.min(3, targetCount));
    const hit0 = Math.max(0.06, resolveDelaySec);
    this.duckBgm(Math.round((hit0 + count * staggerSec + 0.55) * 1000));

    // Phase 1: Cold gothic Auspex double target-lock chirp + psychic capacitor charge
    this.playFilteredTone(1568, 0.075, 'sine', 0.12, 0, {
      endFreq: 2093,
      filterType: 'bandpass',
      filterFreq: 2200,
      filterQ: 4.0,
    });
    this.playFilteredTone(2093, 0.085, 'triangle', 0.11, 0.07, {
      endFreq: 2637,
      filterType: 'bandpass',
      filterFreq: 2800,
      filterQ: 4.2,
    });
    this.playFilteredTone(260, Math.max(0.08, hit0 - 0.04), 'sawtooth', 0.085, 0.04, {
      midFreq: 680,
      endFreq: 1420,
      filterType: 'bandpass',
      filterFreq: 750,
      filterEndFreq: 3200,
      filterQ: 5.5,
    });

    // Phase 2: Staggered hyper-velocity Psycannon silver sniper shots
    for (let i = 0; i < count; i++) {
      const t = hit0 + i * staggerSec;
      // Razor-sharp supersonic railgun crack (distinct from low choppy Ork Dakka!)
      this.playNoiseBurst(0.045, 0.28, t, 4600, 'highpass', 0.002, 1.4);
      this.playNoiseBurst(0.11, 0.24, t + 0.006, 1950, 'bandpass', 0.003, 1.6);
      // Heavy chest-thumping rail recoil sub-bass boom
      this.playTone(190, 0.28, 'sine', 0.30, t, 28, 0.22);
      this.playTraitDrum(t, 0.24, 145, 32);
      // Unmistakable consecrated sterling-silver bell ring
      this.playTraitBell(1760, t + 0.015, 0.58, 0.13, 2.003);
      this.playTone(2637.02, 0.34, 'sine', 0.07, t + 0.02, 2644);
      // Shattering dark Chaos crystal fragments
      this.playNoiseBurst(0.08, 0.14, t + 0.035, 3800, 'bandpass', 0.005, 3.6);
      this.playTone(1180, 0.09, 'triangle', 0.07, t + 0.045, 520);
      // Gilded +6 Lệnh Đen bounty chime
      this.playTone(1318.51, 0.20, 'sine', 0.085, t + 0.11, 1326);
      this.playTone(1567.98, 0.24, 'sine', 0.08, t + 0.155, 1574);
    }
  }

  /**
   * Kho Mật Tòa Dị Giáo: Bespoke tactile audio feedback per purchased weapon / forbidden relic!
   */
  playBlackMarketPurchase(itemId: string) {
    if (this.muted) return;
    switch (itemId) {
      case 'bm_overdrive': {
        // Pressurized Melta canister hiss -> thermal core ignition surge
        this.playNoiseBurst(0.22, 0.16, 0, 3400, 'highpass', 0.012, 1.5);
        this.playFilteredTone(115, 0.42, 'sawtooth', 0.18, 0.05, {
          midFreq: 310,
          endFreq: 520,
          filterType: 'lowpass',
          filterFreq: 480,
          filterEndFreq: 2100,
          filterQ: 2.2,
        });
        this.playTraitDrum(0.14, 0.24, 130, 44);
        break;
      }
      case 'bm_boss_breaker': {
        // Heavy wax-seal stamp -> metallic iron chain shatter!
        this.playTraitDrum(0, 0.28, 120, 38);
        this.playChainLockShatter();
        this.playTraitBrass([196, 293.66, 392], 0.12, 0.42, 0.13, 1600, 740);
        break;
      }
      case 'bm_silver_bullets': {
        // Crisp bolt-action steel chambering (ch-chk!) -> 3 silver shells clicking -> sterling silver ring!
        this.playNoiseBurst(0.032, 0.18, 0, 3200, 'bandpass', 0.003, 3.2);
        this.playTone(620, 0.045, 'square', 0.09, 0.015, 420);
        this.playNoiseBurst(0.038, 0.20, 0.095, 3900, 'bandpass', 0.003, 3.6);
        this.playTone(880, 0.055, 'triangle', 0.11, 0.10, 1240);
        [0.19, 0.26, 0.33].forEach((t, idx) => {
          this.playTraitBell(1318.5 + idx * 240, t, 0.34, 0.095, 2.002);
        });
        break;
      }
      case 'bm_smuggled_map_symbol':
      case 'bm_smuggled_map_pattern':
      case 'bm_smuggled_map_luck': {
        // Forbidden parchment unfurl rustle + astrolabe brass chime
        this.playNoiseBurst(0.16, 0.14, 0, 2100, 'bandpass', 0.02, 1.3);
        const notes =
          itemId === 'bm_smuggled_map_symbol'
            ? [440, 554.37, 659.25, 880]
            : itemId === 'bm_smuggled_map_pattern'
              ? [392, 493.88, 587.33, 783.99]
              : [349.23, 440, 523.25, 698.46];
        notes.forEach((f, idx) => {
          this.playTone(f, 0.24, 'triangle', 0.09, 0.05 + idx * 0.048, f * 1.01);
        });
        break;
      }
      case 'bm_iron_anchor': {
        // Heavy iron battleship anchor slam + engine overdrive hum
        this.playTraitDrum(0, 0.34, 96, 28);
        this.playTraitBell(392, 0.02, 0.54, 0.14, 2.756);
        this.playFilteredTone(82, 0.48, 'sawtooth', 0.16, 0.08, {
          endFreq: 146,
          filterType: 'lowpass',
          filterFreq: 360,
          filterEndFreq: 980,
        });
        break;
      }
      case 'bm_gilded_cannon': {
        // Reliquary vault unseal -> grand Imperial golden Nova Cannon fanfare!
        this.playTraitDrum(0, 0.30, 112, 32);
        this.playTraitBell(587.33, 0.06, 0.92, 0.17, 2.002);
        this.playTraitBrass([146.83, 220, 293.66, 440, 587.33], 0.10, 0.78, 0.17, 2100, 920);
        this.playTone(1174.66, 0.45, 'sine', 0.10, 0.22, 1180);
        break;
      }
      case 'bm_admiral_pact': {
        // Dark Inquisition covenant seal -> low obsidian chord + crimson warp crackle
        this.playTraitDrum(0, 0.32, 84, 26);
        this.playFilteredTone(110, 0.62, 'sawtooth', 0.17, 0.03, {
          midFreq: 103.83,
          endFreq: 98.0,
          filterType: 'lowpass',
          filterFreq: 560,
          filterEndFreq: 220,
          filterQ: 2.4,
        });
        this.playNoiseBurst(0.18, 0.14, 0.06, 2900, 'bandpass', 0.015, 2.6);
        this.playTraitBell(220, 0.10, 0.75, 0.14, 1.94);
        break;
      }
      case 'bm_trait_emblem': {
        // Grand Rosette (=I=) stamp -> monumental imperial choir & brass
        this.playTraitDrum(0, 0.34, 116, 30);
        this.playTraitBell(659.25, 0.04, 1.05, 0.17, 2.002);
        this.playTraitChoir([329.63, 440, 659.25, 880], 0.08, 0.92, 0.14, true);
        this.playTraitBrass([164.81, 246.94, 329.63, 493.88], 0.12, 0.76, 0.17, 2000, 880);
        break;
      }
      default:
        this.playCharmBuy('rare');
    }
  }
}

export const audioEngine = new VaultAudioEngine();
