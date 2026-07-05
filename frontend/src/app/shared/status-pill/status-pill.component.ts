import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

export type PillTone = 'verified' | 'flag' | 'alert' | 'neutral';

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="pill" [class]="'tone-' + tone">
      <span class="dot"></span>{{ label }}
    </span>
  `,
  styles: [`
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px 3px 8px;
      border-radius: 999px;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      border: 1px solid transparent;
      white-space: nowrap;
      line-height: 1.6;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex: none;
    }
    .tone-verified { background: var(--verified-bg); color: var(--verified); border-color: rgba(30,122,108,0.25); }
    .tone-verified .dot { background: var(--verified); }
    .tone-flag { background: var(--flag-bg); color: var(--flag); border-color: rgba(201,122,43,0.3); }
    .tone-flag .dot { background: var(--flag); }
    .tone-alert { background: var(--alert-bg); color: var(--alert); border-color: rgba(179,57,46,0.28); }
    .tone-alert .dot { background: var(--alert); }
    .tone-neutral { background: var(--line-soft); color: var(--slate-soft); border-color: var(--line); }
    .tone-neutral .dot { background: var(--slate-soft); }
  `],
})
export class StatusPillComponent {
  @Input() label = '';
  @Input() tone: PillTone = 'neutral';
}
