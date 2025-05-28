import { callExternalApi } from "./Api.service"

const apiServerUrl = import.meta.env.API_URL

export const getPublicResource = async () => {
  const config = {
    url: `${apiServerUrl}/messages/public`,
    method: "GET",
    headers: {
      "content-type": "application/json",
    },
  }

  const { data, error } = await callExternalApi({ config })

  return {
    data,
    error,
  }
}

export const getProtectedResource = async (accessToken) => {
  const config = {
    url: `${apiServerUrl}/messages/protected`,
    method: "GET",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  }

  const { data, error } = await callExternalApi({ config })

  return {
    data,
    error,
  }
}

export const getAdminResource = async (accessToken) => {
  const config = {
    url: `${apiServerUrl}/messages/administrator`,
    method: "GET",
    headers: {
      "content-type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  }

  const { data, error } = await callExternalApi({ config })

  return {
    data,
    error,
  }
}
