import { backend } from '../api/backend'
import { useResource } from './useResource'

export const usePage = (slug) => useResource(`page:${slug}`, () => backend.page(slug))
export const useSiteInfo = () => useResource('site', () => backend.site())
export const useIssues = () => useResource('issues', () => backend.issues())

const MONTHS = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
]

/** "2024-09-01" → "Вересень 2024": the site shows only month and year of an issue. */
export function issueMonth(publishedOn) {
  const [year, month] = publishedOn.split('-').map(Number)
  return `${MONTHS[month - 1]} ${year}`
}
