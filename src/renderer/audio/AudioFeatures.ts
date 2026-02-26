export interface AudioFeatures {
  frequencyData: Uint8Array;
  timeDomainData: Uint8Array;
  bass: number;
  mid: number;
  treble: number;
  overall: number;
  beat: number;
}
