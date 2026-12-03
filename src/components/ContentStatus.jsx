/** Loading / error line for backend-driven content. */
export default function ContentStatus({ loading, error, what = 'сторінку' }) {
  if (loading) return <p className="content-status">Завантаження…</p>
  if (error) {
    return (
      <p className="content-status form-error">
        Не вдалося завантажити {what}: {error.message}
      </p>
    )
  }
  return null
}
