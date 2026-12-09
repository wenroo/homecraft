import { showerElevation } from './field-layout.js';
import './field-layout.css';

export function mount({ viewport, viewButtons }) {
  const sheet = document.createElement('article');
  sheet.className = 'shower-elevation';
  sheet.innerHTML = showerElevation();
  const print = document.createElement('button');
  print.className = 'button';
  print.type = 'button';
  print.textContent = '打印 / 存为 PDF';
  print.addEventListener('click', () => window.print());
  const brief = document.createElement('a');
  brief.className = 'button download-link';
  brief.href = '#shower-alignment';
  brief.textContent = '工长沟通';
  viewButtons.append(brief, print);
  viewport.append(sheet);
  return { dispose() { sheet.remove(); brief.remove(); print.remove(); } };
}
