import { type AuthUser, type LoginCredentials } from "./types"

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1"

type AuthResponse = {
  user: AuthUser
}

type CsrfResponse = {
  csrfToken: string
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  const { headers, ...requestInit } = init ?? {}

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestInit,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    })
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0)
  }

  if (!response.ok) {
    throw new ApiError(await getErrorMessage(response), response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

async function getErrorMessage(response: Response) {
  if (response.status === 401) {
    return "Invalid username or password."
  }

  if (response.status === 429) {
    return "Too many attempts. Please wait and try again."
  }

  if (response.status >= 500) {
    return "Server error. Please try again later."
  }

  try {
    const data = (await response.json()) as { message?: string | string[] }
    if (Array.isArray(data.message)) {
      return data.message.join(" ")
    }
    return data.message ?? "Request failed."
  } catch {
    return "Request failed."
  }
}

async function getCsrfToken() {
  const response = await request<CsrfResponse>("/auth/csrf")
  return response.csrfToken
}

async function requestWithCsrf<T>(path: string, init: RequestInit): Promise<T> {
  const csrfToken = await getCsrfToken()

  return request<T>(path, {
    ...init,
    headers: {
      ...init.headers,
      "x-csrf-token": csrfToken,
    },
  })
}

export async function login(credentials: LoginCredentials) {
  return requestWithCsrf<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  })
}

export async function getCurrentUser() {
  return request<AuthResponse>("/auth/me")
}

export async function logout() {
  return requestWithCsrf<void>("/auth/logout", {
    method: "POST",
  })
}
