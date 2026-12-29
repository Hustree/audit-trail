import { Component, ElementRef, HostListener, effect, inject, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { IconComponent } from './icon.component';
import { ConfirmService } from './confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (svc.config(); as c) {
      <div class="dialog-backdrop" (mousedown)="onBackdrop($event)">
        <div class="dialog" role="alertdialog" aria-modal="true" [attr.aria-label]="c.title">
          <div class="d-body">
            <div class="d-icon {{ c.tone }}"><app-icon [name]="c.icon" [s]="20" /></div>
            <div>
              <h3>{{ c.title }}</h3>
              <p>{{ c.body }}</p>
            </div>
          </div>
          <div class="d-actions">
            <button #cancelButton class="btn" (click)="svc.cancel()">{{ c.cancelLabel || 'Cancel' }}</button>
            <button
              class="btn {{ c.tone === 'danger' ? 'btn-danger' : 'btn-primary' }}"
              (click)="svc.confirm()"
            >
              {{ c.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  svc = inject(ConfirmService);
  private cancelButton = viewChild<ElementRef<HTMLButtonElement>>('cancelButton');

  constructor() {
    // Start on the safe choice. Enter and Space then press whichever button has focus.
    effect(() => this.cancelButton()?.nativeElement.focus());
  }

  onBackdrop(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.svc.cancel();
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (this.svc.config() && e.key === 'Escape') this.svc.cancel();
  }
}
