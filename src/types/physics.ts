export type Language = 'ar' | 'fr';

export type SimulationModuleId = 
  | 'rope'           // Corde - Onde transversale
  | 'spring'         // Ressort - Onde longitudinale
  | 'water'          // Cuve à eau - Onde 2D & caillou
  | 'bell_jar'       // Cloche à vide - Milieu matériel pour le son
  | 'speaker_candle' // Haut-parleur & bougies - Onde sonore longitudinale
  | 'superposition'; // Superposition de deux ondes

export interface SimulationModuleMeta {
  id: SimulationModuleId;
  titleAr: string;
  titleFr: string;
  categoryAr: string;
  categoryFr: string;
  typeAr: 'مستعرضة' | 'طولية' | 'سطحية ثنائية البعد' | 'خاصية فيزيائية';
  typeFr: 'Transversale' | 'Longitudinale' | 'Bidimensionnelle' | 'Propriété physique';
  icon: string;
  descriptionAr: string;
  descriptionFr: string;
}

export interface WaveParameters {
  amplitude: number;       // cm or relative
  frequency: number;       // Hz
  wavelength: number;      // cm
  tension: number;         // N (for rope/spring)
  speed: number;           // m/s
  damping: number;         // damping coefficient
  pointMPos: number;       // position of point M along x (m)
  waveType: 'pulse' | 'sinusoidal' | 'triangular';
  pulseWidth: number;
  multiPointsMode?: boolean;
}

export interface VacuumParameters {
  pressure: number;        // 0.0 (vacuum) to 1.0 (atm)
  isPumpRunning: boolean;
  pumpSpeed: number;
  bellVolume: number;
  alarmActive: boolean;
}

export interface CandleParameters {
  speakerFrequency: number; // Hz
  speakerAmplitude: number; // mm
  candleCount: number;
  airDensity: number;
}

export interface SuperpositionParameters {
  pulse1Amplitude: number;
  pulse1Width: number;
  pulse2Amplitude: number;
  pulse2Width: number;
  collisionType: 'constructive' | 'destructive' | 'custom';
}
