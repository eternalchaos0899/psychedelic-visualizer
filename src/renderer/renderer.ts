import { AudioCapture } from './audio/AudioCapture';
import { AudioAnalyzer } from './audio/AudioAnalyzer';
import { BeatDetector } from './audio/BeatDetector';
import { WebGLRenderer } from './gl/WebGLRenderer';
import { ShaderManager } from './gl/ShaderManager';
import { ParameterStore } from './ui/ParameterStore';
import { ControlPanel } from './ui/ControlPanel';

async function main(): Promise<void> {
  const canvas = document.getElementById('visualizer-canvas') as HTMLCanvasElement;
  const startScreen = document.getElementById('start-screen')!;
  const startBtn = document.getElementById('start-btn')!;
  const controlPanel = document.getElementById('control-panel')!;

  // Initialize WebGL and shaders immediately (shows even before audio starts)
  const renderer = new WebGLRenderer(canvas);
  const shaderManager = new ShaderManager(renderer.gl);
  const params = new ParameterStore();
  const beatDetector = new BeatDetector();

  let analyzer: AudioAnalyzer | null = null;
  let running = false;

  // Render loop - runs even before audio capture starts
  function frame(): void {
    const features = analyzer
      ? analyzer.getFeatures()
      : {
          frequencyData: new Uint8Array(1024),
          timeDomainData: new Uint8Array(1024).fill(128),
          bass: 0,
          mid: 0,
          treble: 0,
          overall: 0,
          beat: 0,
        };

    if (analyzer) {
      beatDetector.update(features);
      features.beat = beatDetector.getBeatIntensity();
    }

    const p = params.getValues();
    renderer.render(shaderManager.activeProgram, features, {
      speed: p.speed,
      sensitivity: p.sensitivity,
      hueShift: p.hueShift,
      complexity: p.complexity,
    });

    requestAnimationFrame(frame);
  }

  // Start rendering immediately with no audio
  requestAnimationFrame(frame);

  // Auto-cycle logic
  let autoCycleTimer: ReturnType<typeof setInterval> | null = null;

  function updateAutoCycle(): void {
    if (autoCycleTimer) {
      clearInterval(autoCycleTimer);
      autoCycleTimer = null;
    }

    if (params.get('autoCycle')) {
      const presets = shaderManager.getPresetList();
      autoCycleTimer = setInterval(() => {
        const currentIdx = presets.findIndex(
          (p) => p.id === shaderManager.activePresetId
        );
        const nextIdx = (currentIdx + 1) % presets.length;
        shaderManager.setActive(presets[nextIdx].id);
        params.set('activePreset', presets[nextIdx].id);
      }, params.get('autoCycleInterval') * 1000);
    }
  }

  params.addEventListener('change', (e) => {
    const detail = (e as CustomEvent).detail;
    if (detail.key === 'autoCycle' || detail.key === 'autoCycleInterval') {
      updateAutoCycle();
    }
  });

  // Start button - captures system audio
  startBtn.addEventListener('click', async () => {
    try {
      const audioCapture = new AudioCapture();
      const stream = await audioCapture.requestSystemAudio();
      analyzer = new AudioAnalyzer(stream);
      running = true;

      // Hide start screen, show control panel
      startScreen.style.display = 'none';
      controlPanel.classList.remove('hidden');

      // Build UI controls now
      new ControlPanel(params, shaderManager);
    } catch (err) {
      console.error('Failed to capture audio:', err);
      startBtn.textContent = 'Failed - Click to Retry';
    }
  });
}

main();
