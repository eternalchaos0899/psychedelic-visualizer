import { AudioFeatures } from './AudioFeatures';

export class BeatDetector {
  private energyHistory: number[] = [];
  private historySize = 43; // ~0.7 seconds at 60fps
  private beatIntensity = 0;
  private beatDecay = 0.95;
  private threshold = 1.4;

  update(features: AudioFeatures): void {
    const currentEnergy = features.bass * 0.7 + features.overall * 0.3;

    this.energyHistory.push(currentEnergy);
    if (this.energyHistory.length > this.historySize) {
      this.energyHistory.shift();
    }

    const avgEnergy =
      this.energyHistory.reduce((a, b) => a + b, 0) /
      this.energyHistory.length;

    if (
      currentEnergy > avgEnergy * this.threshold &&
      this.beatIntensity < 0.3
    ) {
      this.beatIntensity = 1.0;
    } else {
      this.beatIntensity *= this.beatDecay;
    }
  }

  getBeatIntensity(): number {
    return this.beatIntensity;
  }
}
