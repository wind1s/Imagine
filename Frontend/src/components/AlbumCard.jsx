import { useState, useEffect } from "react"
import Hyperlink from "./Hyperlink"
import LazyApiImage from "./LazyApiImage"
import { useAuth0 } from "@auth0/auth0-react"

import albumApi from "../services/AlbumApi.service.js"

const AlbumCard = ({ albumData }) => {
  const albumId = albumData.id
  const albumName = albumData.name
  const modalId = `album_modal_${albumId}`
  const { getAccessTokenSilently } = useAuth0()
  const [modalOpen, setModalOpen] = useState(false)
  const [previewImages, setPreviewImages] = useState([])
  const [loadedImages, setLoadedImages] = useState(new Set())

  const retrieveAlbumImages = async (id) => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await albumApi.retrieveImages(accessToken, id, { limit: 3 })

    if (data) {
      console.log(data)
      setPreviewImages([...data])
    }

    if (error) {
      console.log("Failed to retrieve images ", JSON.stringify(error, null, 2))
    }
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
          <figure>
            {previewImages[2]?.id ? (
              <LazyApiImage
                imageId={previewImages[2]?.id}
                setLoadedImages={setLoadedImages}
                loadedImages={loadedImages}
                className="rounded-box w-full h-full object-cover"
              />
            ) : (
              <svg
                viewBox="0 0 64 64"
                className="rounded-box w-full h-full object-cover"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Placeholder"
              >
                <rect width="64" height="64" fill="#e5e7eb" />
                <text x="50%" y="50%" textAnchor="middle" dy=".3em" fontSize="14" fill="#9ca3af">
                  No Image
                </text>
              </svg>
            )}
          </figure>
        </div>
      </div>
      <div className="absolute right-[5%] top-[5%] z-20 scale-103 transition-all duration-470 ease-in-out group-hover:-rotate-3">
        <div className="card bg-neutral-content border-1 w-60 h-60">
          <figure>
            <LazyApiImage
              imageId={previewImages[1]?.id}
              setLoadedImages={setLoadedImages}
              loadedImages={loadedImages}
              className="rounded-box w-full h-full object-cover"
            />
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
              <div className="modal-box">
                <h3 className="font-bold text-lg">Hello!</h3>
                <p className="py-4">Press ESC key or click outside to close</p>
              </div>
              <form method="dialog" className="modal-backdrop">
                <button onClick={() => setModalOpen(false)}>close</button>
              </form>
            </dialog>
          </div>
          <figure>
            <Hyperlink href={`/albums/${albumId}`} className="no-underline">
              {previewImages[0]?.id ? (
                <LazyApiImage
                  imageId={previewImages[0].id}
                  setLoadedImages={setLoadedImages}
                  loadedImages={loadedImages}
                  className="rounded-box w-full h-full object-cover"
                />
              ) : (
                <svg
                  viewBox="0 0 64 64"
                  className="rounded-box w-full h-full object-cover"
                  xmlns="http://www.w3.org/2000/svg"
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
