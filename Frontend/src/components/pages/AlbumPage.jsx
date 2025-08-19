import { useEffect, useState, useCallback } from "react"
import useSWR from "swr"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import { useAuth0 } from "@auth0/auth0-react"
import AlbumCard from "../AlbumCard"
import albumApi from "../../services/AlbumApi.service.js"
import TimedAlert from "../TimedAlert"

// SWR fetcher for albums list
const fetchAlbumsWithToken = async ([key, token]) => {
  const { data, error } = await albumApi.list(token)

  if (error) {
    console.log("Failed to retrieve albums", JSON.stringify(error, null, 2))
    throw new Error("Failed to retrieve albums")
  }

  return data
}

function AlbumManager() {
  const [albumName, setAlbumName] = useState("")
  const [alertComponent, setAlertComponent] = useState("")
  const [accessToken, setAccessToken] = useState(null)
  const { getAccessTokenSilently } = useAuth0()

  // Get access token and store it
  useEffect(() => {
    const getToken = async () => {
      try {
        const token = await getAccessTokenSilently()
        setAccessToken(token)
      } catch (error) {
        console.error("Failed to get access token:", error)
      }
    }
    getToken()
  }, [getAccessTokenSilently])

  // SWR hook for fetching albums with auto-refresh
  const {
    data: albums = [],
    error: albumsError,
    isLoading: albumsLoading,
    mutate: mutateAlbums,
  } = useSWR(accessToken ? ["albums-list", accessToken] : null, fetchAlbumsWithToken, {
    revalidateOnFocus: true, // Refresh when user returns to tab
    revalidateOnReconnect: true,
    refreshInterval: 15000, // Auto-refresh every 30 seconds
    dedupingInterval: 5000,
    onError: (error) => {
      setTimedAlert("error", "Failed to load albums: " + error.message)
    },
  })

  const setTimedAlert = (type, message) => {
    setAlertComponent(null) // Clear first
    setTimeout(() => {
      setAlertComponent(<TimedAlert type={type} message={message} />)
    }, 10) // Small delay to ensure state update
  }

  // Manual refresh function for user-triggered updates
  const refreshAlbums = useCallback(() => {
    mutateAlbums()
  }, [mutateAlbums])

  // Create album with proper SWR cache updates
  const createAlbum = async (name) => {
    if (!name) return

    const token = accessToken || (await getAccessTokenSilently())
    const { data, error } = await albumApi.create(token, name)

    if (error) {
      setTimedAlert("error", `Failed to create album ${name}: ` + JSON.stringify(error, null, 2))
      return
    }

    // Optimistic update with revalidation
    mutateAlbums((currentAlbums = []) => [data, ...currentAlbums], {
      revalidate: true,
      populateCache: true,
      rollbackOnError: true,
    })

    setAlbumName("")
    setTimedAlert("success", `Successfully created album ${name}!`)
  }

  // Handle album updates from AlbumCard components
  const handleAlbumUpdate = useCallback(
    (albumId, updatedData) => {
      mutateAlbums(
        (currentAlbums = []) =>
          currentAlbums.map((album) =>
            album.id === albumId ? { ...album, ...updatedData } : album,
          ),
        {
          revalidate: false, // Don't revalidate immediately for updates
          populateCache: true,
          rollbackOnError: true,
        },
      )
    },
    [mutateAlbums],
  )

  // Handle album deletion from AlbumCard components
  const handleAlbumDelete = useCallback(
    (albumId) => {
      mutateAlbums((currentAlbums = []) => currentAlbums.filter((album) => album.id !== albumId), {
        revalidate: false, // Don't revalidate immediately for deletes
        populateCache: true,
        rollbackOnError: true,
      })
    },
    [mutateAlbums],
  )

  // Add visibility change listener for auto-refresh
  useEffect(() => {
    const handleVisibilityChange = () => {
      // Refresh when user returns to the page/tab
      if (!document.hidden && albums.length >= 0) {
        refreshAlbums()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [refreshAlbums, albums.length])

  // Show loading state only when actually loading
  if (albumsLoading || !accessToken) {
    return (
      <div className="p-4 space-y-4">
        <h1 className="font-bold text-xl badge badge-neutral badge-xl">
          <strong>Albums</strong>
        </h1>
        <div className="flex justify-center">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </div>
    )
  }

  // Show error state if there's an error
  if (albumsError) {
    return (
      <div className="p-4 space-y-4">
        <h1 className="font-bold text-xl badge badge-error badge-xl">
          <strong>Albums</strong>
        </h1>
        <p>Failed to load albums. Please try refreshing the page.</p>
        <button className="btn btn-primary" onClick={() => mutateAlbums()}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      {alertComponent}

      <div className="flex justify-between items-center">
        <h1 className="font-bold text-xl badge badge-neutral badge-xl">
          <strong>Albums</strong>
        </h1>
        <button onClick={refreshAlbums} className="btn btn-sm btn-secondary" title="Refresh albums">
          Refresh
        </button>
      </div>

      <div className="flex flex-row items-center gap-2 mt-2">
        <input
          type="text"
          placeholder="Album Name"
          value={albumName}
          onChange={(e) => setAlbumName(e.target.value)}
          className="input input-bordered"
          required
        />
        <button
          onClick={() => createAlbum(albumName)}
          disabled={albumName === ""}
          className="btn btn-md btn-success"
        >
          Create Album
        </button>
      </div>

      {albums.length === 0 ? (
        <p className="font-bold text-xl">
          No albums found. <br />
          Create your first album by entering a name above!
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8">
          {albums.map((alb) => (
            <AlbumCard
              key={alb.id}
              albumData={alb}
              setAlbums={handleAlbumUpdate}
              onAlbumDelete={handleAlbumDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

const AlbumPage = () => (
  <Auth0ProviderConfigured>
    <AlbumManager />
  </Auth0ProviderConfigured>
)

export default AlbumPage
