import { useState, useEffect } from "react"
import Hyperlink from "./Hyperlink"
import LazyApiImage from "./LazyApiImage"
import { useAuth0 } from "@auth0/auth0-react"

import albumApi from "../services/AlbumApi.service.js"

const AlbumCard = ({ albumData, setAlbums }) => {
  const albumId = albumData.id
  const albumName = albumData.name
  const modalId = `album_modal_${albumId}`
  const [albumRename, setAlbumRename] = useState("")
  const { getAccessTokenSilently } = useAuth0()
  const [modalOpen, setModalOpen] = useState(false)
  const [previewImages, setPreviewImages] = useState([])

  const deleteAlbum = async () => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await albumApi.delete(accessToken, albumId)

    if (error) {
      console.log("Failed to delete album", JSON.stringify(error, null, 2))
    }

    setPreviewImages([])
    setAlbums((prev) => prev.filter((alb) => alb.id !== albumId))
    setModalOpen(false)
  }

  const renameAlbum = async (newName) => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await albumApi.partialUpdate(accessToken, albumId, { name: newName })

    if (error) {
      console.log("Failed to rename album", JSON.stringify(error, null, 2))
      return
    }

    setAlbums((prev) => prev.map((alb) => (alb.id === albumId ? { ...alb, name: newName } : alb)))
  }

  const retrieveAlbumImages = async () => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await albumApi.retrieveImages(accessToken, albumId, { limit: 3 })

    if (error) {
      console.log("Failed to retrieve images ", JSON.stringify(error, null, 2))
      return
    }

    setPreviewImages([...data])
  }

  useEffect(() => {
    if (albumId) {
      retrieveAlbumImages(albumId)
    }
  }, [albumId])

  // Use lazyapiimage here
  // use hyperlink istead of href

  return (
    <div className={`relative w-56 h-56 m-8 ${modalOpen ? "" : "group cursor-pointer"}`}>
      <div className="absolute right-[0%] top-[0%] z-10 scale-106 transition-all duration-400 ease-in-out group-hover:-rotate-6">
        <div className="card bg-neutral-content border-1 w-60 h-60">
          <figure className="rounded-box w-full h-full object-cover">
            {previewImages[2]?.id && <LazyApiImage imageId={previewImages[2]?.id} />}
          </figure>
        </div>
      </div>
      <div className="absolute right-[5%] top-[5%] z-20 scale-103 transition-all duration-470 ease-in-out group-hover:-rotate-3">
        <div className="card bg-neutral-content border-1 w-60 h-60">
          <figure className="rounded-box w-full h-full object-cover">
            {previewImages[1]?.id && <LazyApiImage imageId={previewImages[1].id} />}
          </figure>
        </div>
      </div>
      <div className="absolute right-[10%] top-[10%] z-30 scale-100 transition-all duration-540 ease-in-out group-hover:scale-103">
        <div className="card bg-neutral-content border-1 w-60 h-60">
          <div className="card-body flex-row items-center text-center justify-between">
            <p className="text-xs text-neutral truncate overflow-hidden">
              <strong>{albumName}</strong>
            </p>
            {/* Open the modal using document.getElementById('ID').showModal() method */}
            <button
              className="btn btn-neutral btn-sm btn-circle"
              onClick={() => {
                document.getElementById(modalId).showModal()
                setModalOpen(true)
              }}
            >
              <svg
                viewBox="0 0 20 20"
                focusable="false"
                width="18px"
                height="18px"
                fill="currentColor"
              >
                <path fill="none" d="M0 0h20v20H0V0z"></path>
                <path d="M10 6c.82 0 1.5-.68 1.5-1.5S10.82 3 10 3s-1.5.67-1.5 1.5S9.18 6 10 6zm0 5.5c.82 0 1.5-.68 1.5-1.5s-.68-1.5-1.5-1.5-1.5.68-1.5 1.5.68 1.5 1.5 1.5zm0 5.5c.82 0 1.5-.67 1.5-1.5 0-.82-.68-1.5-1.5-1.5s-1.5.68-1.5 1.5c0 .83.68 1.5 1.5 1.5z"></path>
              </svg>
            </button>
            <dialog id={modalId} className="modal">
              <div className="modal-box flex flex-col items-start text-left justify-between">
                <h3 className="font-bold text-lg">Album - {albumName}</h3>
                <div className="flex flex-row items-center gap-2 mt-2">
                  <input
                    type="text"
                    placeholder="New name"
                    value={albumRename}
                    onChange={(e) => setAlbumRename(e.target.value)}
                    className="input input-bordered"
                    required
                  />
                  <button
                    onClick={() => renameAlbum(albumRename)}
                    className="btn btn-md btn-info text-info-content m-2"
                    disabled={!albumRename}
                  >
                    Rename
                  </button>
                </div>
                <button
                  onClick={deleteAlbum}
                  className="btn btn-md btn-error text-error-content mt-4"
                >
                  Delete
                </button>
              </div>
              <form method="dialog" className="modal-backdrop">
                <button onClick={() => setModalOpen(false)}>close</button>
              </form>
            </dialog>
          </div>
          <figure className="rounded-box w-full h-full object-cover">
            <Hyperlink href={`/albums/${albumId}`} className="no-underline">
              {previewImages[0]?.id ? (
                <LazyApiImage imageId={previewImages[0].id} />
              ) : (
                <svg
                  viewBox="0 0 64 64"
                  xmlns="https://www.w3.org/2000/svg"
                  className="rounded-box w-full h-full object-cover"
                  aria-label="Placeholder"
                >
                  <rect width="64" height="64" fill="#e5e7eb" />
                  <text x="50%" y="50%" textAnchor="middle" dy=".3em" fontSize="14" fill="#9ca3af">
                    No Image
                  </text>
                </svg>
              )}
            </Hyperlink>
          </figure>
        </div>
      </div>
    </div>
  )
}

export default AlbumCard
