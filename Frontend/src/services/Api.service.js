import axios from "axios"

/**
 * @type {string}
 */
export const apiServerUrl = import.meta.env.API_URL

/**
 * @typedef {Object} ApiResponse
 * @template T
 * @property {T|null} data - The data returned from the API if successful.
 * @property {{ message: string }|null} error - The error object containing a message if the API call fails.
 */

/**
 *
 * Calls an API service with the provided configuration.
 *
 * @param {import("axios").AxiosInstance} service - An axios instance as service.
 * @param {import("axios").AxiosRequestConfig} config - The configuration object for the API call.
 * @returns {Promise<ApiResponse<T>>} A promise that resolves with an object containing either the data from the API response or an error message.
 */
export const callApi = async (service, config) => {
  try {
    const response = await service(config)
    const { data } = response

    return {
      data,
      error: null,
    }
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      return {
        data: null,
        error: {
          message: error.message,
        },
      }
    }

    const axiosError = error
    const { response } = axiosError

    let message = "HTTP request failed"

    if (response && response.statusText) {
      message = response.statusText
    }

    if (axiosError.message) {
      message = axiosError.message
    }

    if (response && response.data && response.data.message) {
      message = response.data.message
    }

    return {
      data: null,
      error: {
        message,
      },
    }
  }
}
