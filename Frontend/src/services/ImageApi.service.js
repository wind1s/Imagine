import axios from "axios"
import { callApi, apiServerUrl } from "./Api.service.js"

const createImageApiService = () => {
  const axiosApi = axios.create({
    baseURL: apiServerUrl + "/images",
    timeout: 30000, // 30 seconds timeout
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

  /**
   * Upload one or multiple images.
   * @param {string} accessToken - Authorization token.
   * @param {FileList} files - Single file or array of files to upload.
   * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
   * @returns {Promise<import("./Api.service").ApiResponse<T>[]>}
   */
  const upload = async (accessToken, files, albumId, config = {}) => {
    config = {
      url: "/",
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      ...config,
    }

    // files is a filelist from input html tag
    const fileArray = Array.from(files)
    const uploaded = []

    for (const file of fileArray) {
      const formData = new FormData()
      formData.append("image", file)
      formData.append("name", file.name)
      if (albumId) {
        formData.append("album_id", albumId)
      }
      config.data = formData

      const res = await api(config)

      uploaded.push(res)
    }

    return uploaded
  }

  return {
    /**
     * List images metadata
     * @param {string} accessToken - Authorization token.
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    listOwned: (accessToken, config = {}) => {
      config = {
        url: "/",
        method: "GET",
        params: {
          owned_only: true,
        },
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        ...config,
      }

      return api(config)
    },

    /**
     * Retrieve image metadata
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the image to retrieve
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

    upload,

    /**
     * Update all image metadata
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the image to update.
     * @param {object} data - Data to update the image with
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
     * Update some image metadata
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the image to partially update
     * @param {object} data - Data to update the image with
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
     * Delete image
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the image to delete.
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
     * Retrieve image file.
     * @param {string} accessToken - Authorization token.
     * @param {string} id - ID for the image to retrieve
     * @param {import("axios").AxiosRequestConfig} [config] - Optional axios config, e.g. onUploadProgress.
     * @returns {Promise<import("./Api.service").ApiResponse<T>>}
     */
    retrieveImage: (accessToken, id, config = {}) => {
      config = {
        url: `/${id}/file/`,
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: undefined,
        },
        responseType: "blob", // important to get raw binary
        ...config,
      }

      return api(config)
    },
  }
}

const imageApi = createImageApiService()
export default imageApi
