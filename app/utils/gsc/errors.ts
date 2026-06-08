export type GscErrorCode =
   | 'DOMAIN_NOT_FOUND'
   | 'GSC_NOT_CONFIGURED'
   | 'AUTH_FAILED'
   | 'QUOTA_EXCEEDED'
   | 'PROPERTY_NOT_FOUND'
   | 'INVALID_PARAM'
   | 'API_ERROR';

export type GscError = {
   code: GscErrorCode,
   message: string,
};

export function gscError(code: GscErrorCode, message: string): { error: GscError } {
   return { error: { code, message } };
}

export function isGscError(data: any): data is { error: GscError } {
   return data && typeof data.error === 'object' && 'code' in data.error;
}
