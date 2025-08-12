import { useEffect, useState } from "react"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import { useAuth0 } from "@auth0/auth0-react"
import AlbumCard from "../AlbumCard"
import albumApi from "../../services/AlbumApi.service.js"

function AlbumManager() {
  const [albums, setAlbums] = useState([])
  const [albumName, setAlbumName] = useState("")
  const { getAccessTokenSilently } = useAuth0()

  // Only fetch Album list (metadata), not the actual Albums
  const fetchAlbumList = async () => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await albumApi.list(accessToken)

    if (data) {
      setAlbums((prevAlbums) => {
        const uniqueAlbums = data.filter((img) => !prevAlbums.some((prev) => prev.id === img.id))
        return [...prevAlbums, ...uniqueAlbums]
      })
    }

    if (error) {
      console.log("Failed to list Albums", JSON.stringify(error, null, 2))
    }
  }

  const createAlbum = async (name) => {
    if (!name) return

    const accessToken = await getAccessTokenSilently()
    const { data, error } = await albumApi.create(accessToken, name)

    if (error) {
      console.log("Failed to create album", JSON.stringify(error, null, 2))
      return
    }

    setAlbums((prev) => [...prev, data])
    setAlbumName("")
  }

  // Handle hash changes and initial load
  useEffect(() => {
    fetchAlbumList()
  }, [])

  return (
    <div className="p-4 space-y-4">
      <h1 className="font-bold text-xl">
        <strong>Albums</strong>
      </h1>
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
        <p>No albums found</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8">
          {albums.map((alb, index) => (
            <div key={index} className="flex flex-col space-y-2">
              <AlbumCard albumData={alb} setAlbums={setAlbums} className="w-full h-full" />
            </div>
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
