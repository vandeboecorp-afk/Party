/**
 * Operational error carrying an HTTP status code and a machine-readable code.
 * The global error handler recognises these and returns clean JSON; anything
 * that is NOT an ApiError is treated as an unexpected 500.
 */
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, message: string, code = 'error', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static badRequest(message: string, details?: unknown): ApiError {
    return new ApiError(400, message, 'bad_request', details);
  }
  static unauthorized(message = 'Authentication required'): ApiError {
    return new ApiError(401, message, 'unauthorized');
  }
  static forbidden(message = 'Insufficient permissions'): ApiError {
    return new ApiError(403, message, 'forbidden');
  }
  static notFound(message = 'Resource not found'): ApiError {
    return new ApiError(404, message, 'not_found');
  }
  static conflict(message: string): ApiError {
    return new ApiError(409, message, 'conflict');
  }
  static serviceUnavailable(message: string): ApiError {
    return new ApiError(503, message, 'service_unavailable');
  }
}
