export class ApiError extends Error {
  constructor(status, message, field) {
    super(message)
    this.status = status
    this.field = field
  }
}

function errorFromBody(status, body) {
  const error = body?.error
  if (typeof error === 'string') return new ApiError(status, error)
  if (error?.message) return new ApiError(status, error.message, error.field)
  return new ApiError(status, `Помилка запиту (${status})`)
}

export async function request(baseUrl, path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Сервер недоступний. Спробуйте пізніше.')
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) throw errorFromBody(response.status, data)
  return data
}

/** Fetches a protected file and hands it to the browser as a download. */
export async function downloadFile(url, { token, filename }) {
  let response
  try {
    response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  } catch {
    throw new ApiError(0, 'Сервер недоступний. Спробуйте пізніше.')
  }
  if (!response.ok) throw errorFromBody(response.status, await response.json().catch(() => null))

  const href = URL.createObjectURL(await response.blob())
  const link = Object.assign(document.createElement('a'), { href, download: filename })
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(href)
}
