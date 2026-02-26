import { ParameterStore } from './ParameterStore';
import { ShaderManager } from '../gl/ShaderManager';

export class ControlPanel {
  private panel: HTMLElement;

  constructor(params: ParameterStore, shaderManager: ShaderManager) {
    this.panel = document.getElementById('control-panel')!;
    this.panel.innerHTML = '';

    // Title
    const title = document.createElement('h2');
    title.textContent = 'Controls';
    this.panel.appendChild(title);

    // Preset selector
    this.createSelect(
      'Visualization',
      shaderManager.getPresetList().map((p) => ({ value: p.id, label: p.name })),
      params.get('activePreset'),
      (val) => {
        params.set('activePreset', val);
        shaderManager.setActive(val);
      }
    );

    // Sliders
    this.createSlider('Speed', 0.1, 3.0, params.get('speed'), 0.1, (v) =>
      params.set('speed', v)
    );
    this.createSlider(
      'Sensitivity',
      0.1,
      3.0,
      params.get('sensitivity'),
      0.1,
      (v) => params.set('sensitivity', v)
    );
    this.createSlider(
      'Hue Shift',
      0.0,
      1.0,
      params.get('hueShift'),
      0.01,
      (v) => params.set('hueShift', v)
    );
    this.createSlider(
      'Complexity',
      0.0,
      1.0,
      params.get('complexity'),
      0.01,
      (v) => params.set('complexity', v)
    );

    // Auto-cycle toggle
    this.createToggle('Auto-Cycle', params.get('autoCycle'), (v) =>
      params.set('autoCycle', v)
    );

    // Auto-cycle interval
    this.createSlider(
      'Cycle Interval (s)',
      5,
      60,
      params.get('autoCycleInterval'),
      1,
      (v) => params.set('autoCycleInterval', v)
    );

    // Fullscreen button
    this.createButton('Fullscreen (F11)', () => {
      if (window.electronAPI) {
        window.electronAPI.toggleFullscreen();
      } else {
        document.documentElement.requestFullscreen();
      }
    });

    // Toggle sidebar with Tab
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        this.panel.classList.toggle('hidden');
      }
      if (e.key === 'F11') {
        e.preventDefault();
        if (window.electronAPI) {
          window.electronAPI.toggleFullscreen();
        }
      }
    });
  }

  private createSelect(
    label: string,
    options: { value: string; label: string }[],
    defaultVal: string,
    onChange: (val: string) => void
  ): void {
    const group = document.createElement('div');
    group.className = 'control-group';

    const lbl = document.createElement('label');
    lbl.textContent = label;
    group.appendChild(lbl);

    const select = document.createElement('select');
    for (const opt of options) {
      const option = document.createElement('option');
      option.value = opt.value;
      option.textContent = opt.label;
      if (opt.value === defaultVal) option.selected = true;
      select.appendChild(option);
    }
    select.addEventListener('change', () => onChange(select.value));
    group.appendChild(select);

    this.panel.appendChild(group);
  }

  private createSlider(
    label: string,
    min: number,
    max: number,
    defaultVal: number,
    step: number,
    onChange: (val: number) => void
  ): void {
    const group = document.createElement('div');
    group.className = 'control-group';

    const lbl = document.createElement('label');
    lbl.textContent = label;

    const valueDisplay = document.createElement('span');
    valueDisplay.className = 'value-display';
    valueDisplay.textContent = defaultVal.toFixed(step < 1 ? 2 : 0);
    lbl.appendChild(valueDisplay);

    group.appendChild(lbl);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(defaultVal);
    input.addEventListener('input', () => {
      const val = parseFloat(input.value);
      valueDisplay.textContent = val.toFixed(step < 1 ? 2 : 0);
      onChange(val);
    });
    group.appendChild(input);

    this.panel.appendChild(group);
  }

  private createToggle(
    label: string,
    defaultVal: boolean,
    onChange: (val: boolean) => void
  ): void {
    const group = document.createElement('div');
    group.className = 'control-group';

    const wrapper = document.createElement('div');
    wrapper.className = 'toggle-wrapper';

    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.marginBottom = '0';
    wrapper.appendChild(lbl);

    const toggle = document.createElement('label');
    toggle.className = 'toggle';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = defaultVal;
    input.addEventListener('change', () => onChange(input.checked));

    const slider = document.createElement('span');
    slider.className = 'slider';

    toggle.appendChild(input);
    toggle.appendChild(slider);
    wrapper.appendChild(toggle);

    group.appendChild(wrapper);
    this.panel.appendChild(group);
  }

  private createButton(label: string, onClick: () => void): void {
    const group = document.createElement('div');
    group.className = 'control-group';

    const btn = document.createElement('button');
    btn.className = 'panel-btn';
    btn.textContent = label;
    btn.addEventListener('click', onClick);

    group.appendChild(btn);
    this.panel.appendChild(group);
  }
}
