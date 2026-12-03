import { Component, injectAsync, input, signal, onIdle } from '@angular/core';

import type { Ticket } from '../tickets/ticket';
import type { IncidentBrief } from './incident-insights';

@Component({
  selector: 'app-incident-insights-panel',
  template: `
    <div class="d-flex flex-wrap gap-2 mb-3">
      <button
        class="btn btn-primary"
        type="button"
        [disabled]="loading()"
        (click)="generateBrief()"
      >
        @if (loading()) {
          <span class="spinner-border spinner-border-sm me-1" role="status"></span>
          Building brief…
        } @else {
          <i class="bi bi-stars"></i> Build incident brief
        }
      </button>
      <button class="btn btn-outline-secondary" type="button" (click)="simulateRenderFailure()">
        Try the error-boundary demo
      </button>
    </div>

    @if (loadError(); as message) {
      <div class="alert alert-warning mb-3" role="alert">
        <i class="bi bi-exclamation-circle"></i> Could not prepare the brief: {{ message }}
      </div>
    }

    @boundary {
      <section class="rounded border bg-body-tertiary p-3">
        {{ renderProbe() }}
        @if (brief(); as report) {
          <div class="row g-3">
            <div class="col-4">
              <div class="small text-body-secondary">Open</div>
              <div class="fs-4 fw-semibold">{{ report.openCount }}</div>
            </div>
            <div class="col-4">
              <div class="small text-body-secondary">High priority</div>
              <div class="fs-4 fw-semibold text-danger">{{ report.highPriorityCount }}</div>
            </div>
            <div class="col-4">
              <div class="small text-body-secondary">Need an owner</div>
              <div class="fs-4 fw-semibold text-warning">{{ report.unassignedHighCount }}</div>
            </div>
          </div>
          <div class="border-top mt-3 pt-3">
            <span class="fw-semibold"
              ><i class="bi bi-arrow-right-circle"></i> Suggested next step</span
            >
            <p class="mb-0 mt-1">{{ report.nextStep }}</p>
          </div>
        } @else {
          <div class="text-body-secondary">
            <i class="bi bi-info-circle"></i>
            Build a brief to see the current queue and a suggested next step.
          </div>
        }
      </section>
    } @error (let error; retry = $reset) {
      <div class="alert alert-danger mb-0" role="alert">
        <div class="fw-semibold">
          <i class="bi bi-shield-exclamation"></i> This panel hit a rendering error.
        </div>
        <div class="small mt-1">{{ error.message }}</div>
        <div class="small mt-1">
          The global error handler also logs the component and boundary in the console.
        </div>
        <button
          class="btn btn-sm btn-outline-danger mt-2"
          type="button"
          (click)="recoverBoundary(retry)"
        >
          Reset panel
        </button>
      </div>
    }
  `,
})
export class IncidentInsightsPanel {
  readonly tickets = input.required<Ticket[]>();

  protected readonly loading = signal(false);
  protected readonly brief = signal<IncidentBrief | null>(null);
  protected readonly loadError = signal<string | null>(null);

  private readonly shouldFailRendering = signal(false);
  private readonly loadInsights = injectAsync(() =>
    import('./incident-insights').then((module) => module.IncidentInsights)
  );

  protected async generateBrief(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);

    try {
      const insights = await this.loadInsights();
      this.brief.set(insights.createBrief(this.tickets()));
    } catch (error) {
      this.loadError.set(error instanceof Error ? error.message : 'Unexpected loading error.');
    } finally {
      this.loading.set(false);
    }
  }

  protected renderProbe(): string {
    if (this.shouldFailRendering()) {
      throw new Error('Demo error: the panel template could not render.');
    }
    return '';
  }

  protected simulateRenderFailure(): void {
    this.shouldFailRendering.set(true);
  }

  protected recoverBoundary(reset: () => void): void {
    this.shouldFailRendering.set(false);
    reset();
  }
}
