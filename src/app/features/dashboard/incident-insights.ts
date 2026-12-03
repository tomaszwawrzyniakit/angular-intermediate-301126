import { Service } from '@angular/core';

import type { Ticket } from '../tickets/ticket';

export interface IncidentBrief {
  openCount: number;
  highPriorityCount: number;
  unassignedHighCount: number;
  nextStep: string;
}

@Service()
export class IncidentInsights {
  createBrief(tickets: readonly Ticket[]): IncidentBrief {
    const openTickets = tickets.filter((ticket) => ticket.status !== 'done');
    const highPriority = openTickets.filter((ticket) => ticket.priority === 'high');
    const unassignedHigh = highPriority.filter((ticket) => !ticket.assignee);

    return {
      openCount: openTickets.length,
      highPriorityCount: highPriority.length,
      unassignedHighCount: unassignedHigh.length,
      nextStep: unassignedHigh.length
        ? `Assign an owner to ${unassignedHigh.length} unassigned high-priority ${
            unassignedHigh.length === 1 ? 'ticket' : 'tickets'
          }.`
        : highPriority.length
          ? 'Review the high-priority queue and confirm its next actions.'
          : 'No urgent work is waiting. Keep an eye on the open queue.',
    };
  }
}
