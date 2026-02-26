export interface Params {
  speed: number;
  sensitivity: number;
  hueShift: number;
  complexity: number;
  activePreset: string;
  autoCycle: boolean;
  autoCycleInterval: number;
}

export class ParameterStore extends EventTarget {
  private params: Params = {
    speed: 1.0,
    sensitivity: 1.0,
    hueShift: 0.0,
    complexity: 0.5,
    activePreset: 'plasma',
    autoCycle: false,
    autoCycleInterval: 15,
  };

  get<K extends keyof Params>(key: K): Params[K] {
    return this.params[key];
  }

  set<K extends keyof Params>(key: K, value: Params[K]): void {
    (this.params as Record<string, unknown>)[key] = value;
    this.dispatchEvent(new CustomEvent('change', { detail: { key, value } }));
  }

  getValues(): Params {
    return { ...this.params };
  }
}
