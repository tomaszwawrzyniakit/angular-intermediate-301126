import { httpResource } from '@angular/common/http';
import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Ticket } from '../tickets/ticket';
import { IncidentInsightsPanel } from './incident-insights-panel';
import { StatusChart } from './status-chart';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, StatusChart, IncidentInsightsPanel],
  template: `
    <h1 class="h3 mb-4">Operations overview</h1>

    <div class="row g-3 mb-4">
      @for (kpi of kpis(); track kpi.label) {
        <div class="col-6 col-lg-3">
          <div class="card h-100">
            <div class="card-body">
              <div class="text-body-secondary small">
                <i class="bi {{ kpi.icon }}"></i> {{ kpi.label }}
              </div>
              <div class="fs-2 fw-semibold {{ kpi.css }}">
                {{ tickets.hasValue() ? kpi.value : '–' }}
              </div>
            </div>
          </div>
        </div>
      }
    </div>

    <div class="row g-4">
      <div class="col-lg-6">
        <div class="card h-100">
          <div class="card-header">Needs an owner (high priority)</div>
          <div class="list-group list-group-flush">
            @for (t of unassignedHigh(); track t.id) {
              <a class="list-group-item list-group-item-action" [routerLink]="['/tickets', t.id]">
                #{{ t.id }} {{ t.title }}
              </a>
            } @empty {
              <!-- Empty state: say why it is empty, and make it a good thing -->
              <div class="list-group-item text-success">
                <i class="bi bi-check2-circle"></i> Every high-priority ticket has an owner.
              </div>
            }
          </div>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="card h-100">
          <div class="card-header">Tickets by status</div>
          <div class="card-body">
            @defer (on viewport; hydrate on viewport) {
              <app-status-chart [tickets]="tickets.value()" />
            } @placeholder (minimum 300ms) {
              <div class="placeholder-glow">
                <span class="placeholder col-12 mb-2"></span>
                <span class="placeholder col-12 mb-2"></span>
                <span class="placeholder col-12"></span>
              </div>
            } @loading (after 100ms; minimum 300ms) {
              <div class="spinner-border spinner-border-sm" role="status">
                <span class="visually-hidden">Loading chart</span>
              </div>
            } @error {
              <div class="alert alert-warning mb-0">The chart could not be loaded.</div>
            }
          </div>
        </div>
      </div>

      <div class="col-12">
        <div class="card">
          <div class="card-header d-flex align-items-center gap-2">
            <i class="bi bi-lightning-charge text-warning"></i>
            On-call incident brief
            <span class="badge text-bg-secondary ms-auto">Lazy demo</span>
          </div>
          <div class="card-body">
            @defer (on hover; prefetch on idle) {
              <app-incident-insights-panel [tickets]="tickets.value()" />
            } @placeholder {
              <div class="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
                <div>
                  <div class="fw-semibold">Need a quick handover?</div>
                  <div class="small text-body-secondary">
                    Load the incident desk only when you open it.
                  </div>
                </div>
                <button class="btn btn-outline-primary ms-sm-auto" type="button">
                  <i class="bi bi-arrow-down-circle"></i> Open incident desk
                </button>
              </div>
            } @loading (after 10ms; minimum 2000ms) {
              <div class="d-flex align-items-center gap-2 text-body-secondary">
                <span class="spinner-border spinner-border-sm" role="status"></span>
                Preparing the incident desk…
              </div>
            } @error {
              <div class="alert alert-warning mb-0" role="alert">
                <i class="bi bi-exclamation-circle"></i>
                The incident desk could not be loaded. Refresh the page to try again.
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class Dashboard {
  protected readonly tickets = httpResource<Ticket[]>(() => '/api/tickets', { defaultValue: [] });

  protected readonly unassignedHigh = computed(() =>
    this.tickets.value().filter((t) => t.priority === 'high' && !t.assignee && t.status !== 'done'),
  );

  protected readonly kpis = computed(() => {
    const all = this.tickets.value();
    return [
      {
        label: 'Open',
        icon: 'bi-inbox',
        css: '',
        value: all.filter((t) => t.status !== 'done').length,
      },
      {
        label: 'High priority',
        icon: 'bi-exclamation-triangle',
        css: 'text-danger',
        value: all.filter((t) => t.priority === 'high').length,
      },
      {
        label: 'Done',
        icon: 'bi-check2-circle',
        css: 'text-success',
        value: all.filter((t) => t.status === 'done').length,
      },
      {
        label: 'Unassigned',
        icon: 'bi-person-dash',
        css: 'text-warning',
        value: all.filter((t) => !t.assignee).length,
      },
    ];
  });
}
