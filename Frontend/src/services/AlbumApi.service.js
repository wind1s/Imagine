import axios from "axios"
import { callApi, apiServerUrl } from "./Api.service.js"

const createAlbumApiService = () => {
  const axiosApi = axios.create({
    baseURL: apiServerUrl + "/albums",
    timeout: 15000, // 15 seconds timeout
    headers: {
      Accept: "application/json",
    },
    responseType: "json",
  })

  /**
   * @param {import("axios").AxiosRequestConfig} config
   * @returns {Promise<import("./Api.service").ApiResponse<T>>}
   */
  const api = (config) => callApi(axiosApi, config)

  return {
    /**
     * List albums metadata
     * @param {string} accessToken - Authorization token.
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    list: (accessToken, config = {}) => {
      config = {
        url: "/",
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        ...config,
      }

      return api(config)
    },

    /**
     * Retrieve album metadata
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the album to retrieve
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    retrieve: (accessToken, id, config = {}) => {
      config = {
        url: `/${id}/`,
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        ...config,
      }

      return api(config)
    },

    /**
     * Create a new album
     * @param {string} accessToken - Authorization token.
     * @param {string} data - Data for the new album
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>[]>}
     */
    create: (accessToken, name, config = {}) => {
      config = {
        url: "/",
        method: "POST",
        data: { name: name },
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        ...config,
      }

      return api(config)
    },

    /**
     * Update all album metadata
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the album to update
     * @param {object} data - Data to update the album with
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    update: (accessToken, id, data, config = {}) => {
      config = {
        url: `/${id}/`,
        method: "PUT",
        data: data,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        ...config,
      }

      return api(config)
    },

    /**
     * Update some album metadata
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the album to partially update
     * @param {object} data - Data to update the album with
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    partialUpdate: (accessToken, id, data, config = {}) => {
      config = {
        url: `/${id}/`,
        method: "PATCH",
        data: data,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        ...config,
      }

      return api(config)
    },

    /**
     * Delete album
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the album to delete.
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    delete: (accessToken, id, config = {}) => {
      config = {
        url: `/${id}/`,
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        ...config,
      }

      return api(config)
    },

    /**
     * Retrieve images metadata in album.
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the image to retrieve
     * @param {object} [params] - Query parameters to supply. Supports limit query to limit images retrieved.
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    retrieveImages: (accessToken, id, query = {}, config = {}) => {
      config = {
        ...config,
        url: `/${id}/images/`,
        method: "GET",
        params: query,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          ...(config.headers || {}),
        },
      }

      return api(config)
    },
  }
}

const albumApi = createAlbumApiService()
export default albumApi
