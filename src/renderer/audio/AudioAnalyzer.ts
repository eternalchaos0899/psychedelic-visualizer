import { AudioFeatures } from './AudioFeatures';

function averageRange(data: Uint8Array, start: number, end: number): number {
  let sum = 0;
  for (let i = start; i < end; i++) {
    sum += data[i];
  }
  return sum / (end - start || 1);
}

export class AudioAnalyzer {
  private audioCtx: AudioContext;
  private analyser: AnalyserNode;
  private source: MediaStreamAudioSourceNode;
  private frequencyData: Uint8Array;
  private timeDomainData: Uint8Array;

  constructor(stream: MediaStream, fftSize = 2048) {
    this.audioCtx = new AudioContext();
    this.source = this.audioCtx.createMediaStreamSource(stream);
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = fftSize;
    this.analyser.smoothingTimeConstant = 0.6;
    this.source.connect(this.analyser);
    // Don't connect to destination - we don't want to play the audio back

    const binCount = this.analyser.frequencyBinCount;
    this.frequencyData = new Uint8Array(binCount);
    this.timeDomainData = new Uint8Array(binCount);
  }

  getFeatures(): AudioFeatures {
    this.analyser.getByteFrequencyData(this.frequencyData);
    this.analyser.getByteTimeDomainData(this.timeDomainData);

    const binCount = this.frequencyData.length;
    const bassEnd = Math.floor(binCount * 0.1);
    const midEnd = Math.floor(binCount * 0.4);

    const bass = averageRange(this.frequencyData, 0, bassEnd) / 255;
    const mid = averageRange(this.frequencyData, bassEnd, midEnd) / 255;
    const treble = averageRange(this.frequencyData, midEnd, binCount) / 255;
    const overall = averageRange(this.frequencyData, 0, binCount) / 255;

    return {
      frequencyData: this.frequencyData,
      timeDomainData: this.timeDomainData,
      bass,
      mid,
      treble,
      overall,
      beat: 0,
    };
  }

  destroy(): void {
    this.source.disconnect();
    this.audioCtx.close();
  }
}
