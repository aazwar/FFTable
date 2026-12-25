// Types for the raw-source export "@aazwar/fftable/src/js/http.js"; a
// declaration file beside the JS is how TypeScript picks it up.
/** POST JSON (or FormData) with the framework's CSRF conventions and response-envelope handling. */
export function fetchData(
    url: string,
    data: any,
    json?: boolean,
    csrfToken?: string | null,
): Promise<any>;
