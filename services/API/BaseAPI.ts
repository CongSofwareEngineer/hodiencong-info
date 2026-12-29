import { getCookie, setCookie } from '../Cookies'

import { REQUEST_TYPE, OBSERVER_KEY, COOKIE_KEY, COOKIE_KEY_EXPIRED } from '@/constants/app'
import fetchConfig, { fetchData, ClientAPITypeParam, ResponseType } from '@/config/fetchConfig'
import ObserverService from '@/services/observer'

class BaseAPI<T, F> {
  baseUrl: string = ''
  router: string = ''

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_APP || ''
  }

  static refreshPromise: Promise<any> | null = null

  static async updateCookie() {
    const tokenRefresh: any = await getCookie(COOKIE_KEY.TokenRefresh)

    const res = await fetchConfig({
      url: '/auth/refresh',
      method: REQUEST_TYPE.POST,
      tokenRefresh: tokenRefresh,
    })

    if (res?.data?.tokenAccess) {
      BaseAPI.refreshPromise = null
      await setCookie(COOKIE_KEY.TokenAccess, res.data.tokenAccess, COOKIE_KEY_EXPIRED.TokenAccess)

      return res
    } else {
      ObserverService.emit(OBSERVER_KEY.LogOut, false)

      return null
    }
  }

  async request<R = any, B = any>(
    method: REQUEST_TYPE,
    urlOriginal: string,
    body?: B,
    config?: Partial<ClientAPITypeParam>
  ): Promise<ResponseType<R>> {
    let url = urlOriginal
    // Our own Next.js routes: same origin, and they read the token cookie themselves
    const isOwnApi = url.startsWith('/api/')

    if (this.router && !url.startsWith('/auth') && !isOwnApi) {
      url = this.router + '/' + url
      url = url.replace('//', '/')
    }

    const response = await fetchData({
      ...config,
      url,
      body,
      method,
      baseURL: isOwnApi ? window.location.origin : this.baseUrl,
      ...(isOwnApi && { isAuth: false }),
    })

    if (!config?.noRefreshToken) {
      if ((response?.status === 401 || response?.error === 'unauthorized') && urlOriginal !== '/auth/refresh') {
        if (!BaseAPI.refreshPromise) {
          BaseAPI.refreshPromise = BaseAPI.updateCookie()
        }

        const refreshRes = await BaseAPI.refreshPromise

        if (refreshRes?.data?.status) {
          return await this.request<R, B>(method, urlOriginal, body, config)
        } else {
          ObserverService.emit(OBSERVER_KEY.LogOut, false)
        }
      }
    }

    return response
  }

  async get<R = T[], B = F>(url: string, query?: B, config?: Partial<ClientAPITypeParam>) {
    if (query) {
      const queryObj = new URLSearchParams(query as any)
      const queryString = queryObj.toString()

      url = url + `?${queryString}`
    }
    if (!url.startsWith('/')) {
      url = '/' + url
    }
    const res = await this.request<R, B>(REQUEST_TYPE.GET, url, undefined, config)

    return res?.data
  }

  post<R = T, B = Partial<T>>(url: string, body?: B, config?: Partial<ClientAPITypeParam>) {
    if (!url?.startsWith('/')) {
      url = '/' + url
    }

    return this.request<R, B>(REQUEST_TYPE.POST, url, body, config)
  }

  put<R = T, B = Partial<T>>(url: string, body?: B, config?: Partial<ClientAPITypeParam>) {
    if (!url?.startsWith('/')) {
      url = '/' + url
    }

    return this.request<R, B>(REQUEST_TYPE.PUT, url, body, config)
  }

  patch<R = T, B = Partial<T>>(url: string, body?: B, config?: Partial<ClientAPITypeParam>) {
    if (!url?.startsWith('/')) {
      url = '/' + url
    }

    return this.request<R, B>(REQUEST_TYPE.PATCH, url, body, config)
  }

  delete<R = T, B = any>(id: string, body?: B, config?: Partial<ClientAPITypeParam>) {
    const url = `/delete/${id}`

    return this.request<R, B>(REQUEST_TYPE.DELETE, url, body, config)
  }

  create(body: Partial<T>) {
    const url = `/create`

    return this.post<T>(url, body)
  }

  update(id: string = '', body: Partial<T>) {
    const url = `/update/${id}`

    return this.put<T>(url, body)
  }
  getByPagination<R = T[], B = F>(url: string, query?: B, config?: Partial<ClientAPITypeParam>) {
    if (query) {
      const queryObj = new URLSearchParams(query as any)
      const queryString = queryObj.toString()

      url = url + `?${queryString}`
    }
    if (!url.startsWith('/')) {
      url = '/' + url
    }

    return this.request<
      {
        data: R
        pagination: {
          page: number
          limit: number
          total: number
          totalPages: number
        }
      },
      B
    >(REQUEST_TYPE.GET, url, undefined, config)
  }
}

export default BaseAPI
