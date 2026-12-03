import { downloadFile, request } from './http'

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

export const backend = {
  register: (data) => request(BASE_URL, '/auth/register/', { method: 'POST', body: data }),
  login: (credentials) => request(BASE_URL, '/auth/login/', { method: 'POST', body: credentials }),
  refresh: (refreshToken) =>
    request(BASE_URL, '/auth/refresh/', { method: 'POST', body: { refresh_token: refreshToken } }),
  logout: (refreshToken) =>
    request(BASE_URL, '/auth/logout/', { method: 'POST', body: { refresh_token: refreshToken } }),
  me: (token) => request(BASE_URL, '/auth/me/', { token }),
  ownedProducts: (token) => request(BASE_URL, '/me/products/', { token }),

  /** Published issues, newest first: `{items: IssueSummary[], count}`. */
  issues: ({ limit = 50, offset = 0 } = {}) => request(BASE_URL, `/issues/?limit=${limit}&offset=${offset}`),
  latestIssue: () => request(BASE_URL, '/issues/latest/'),
  /** Issue with description, gallery `images`, `donation` ({product_id, min_amount, suggested_amounts}) and `has_pdf`. */
  issue: (number) => request(BASE_URL, `/issues/${number}/`),
  downloadIssue: (token, number) =>
    downloadFile(`${BASE_URL}/issues/${number}/download/`, { token, filename: `kflaner-${number}.pdf` }),

  /** Admin-editable page: about | letter | merch | join | issue-purchase. Section bodies are Markdown. */
  page: (slug) => request(BASE_URL, `/pages/${slug}/`),
  /** Tagline, contacts and social links. */
  site: () => request(BASE_URL, '/site/'),
}
