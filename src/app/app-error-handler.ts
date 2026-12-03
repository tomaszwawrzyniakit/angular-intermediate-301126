import { ErrorHandler, Injectable } from '@angular/core';
import type { ErrorDetails } from '@angular/core';

@Injectable()
export class AppErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    console.error('[OpsBoard] Unhandled application error:', error);
  }

  onViewError(error: Error, details: ErrorDetails): void {
    const componentName = details.declarationType.name;
    const boundaryName = details.boundary?.type.name ?? 'unknown boundary';

    console.error(
      `[OpsBoard] Rendering error in ${componentName}, caught by ${boundaryName}:`,
      error,
    );
  }
}
