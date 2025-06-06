import React, { useState } from "react"

const AlbumCard = () => {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <a href="/image" className="no-underline">
      <div className={`relative w-60 h-60 m-10 ${modalOpen ? "" : "group cursor-pointer"}`}>
        <div className="absolute right-[0%] top-[0%] z-10 scale-106 transition-all duration-400 ease-in-out group-hover:-rotate-6">
          <div className="card bg-neutral-content border-1 w-60 h-60">
            <figure>
              <img
                src="https://img.daisyui.com/images/stock/photo-1572635148818-ef6fd45eb394.webp"
                className="rounded-box w-full h-full object-cover"
              />
            </figure>
          </div>
        </div>
        <div className="absolute right-[5%] top-[5%] z-20 scale-103 transition-all duration-470 ease-in-out group-hover:-rotate-3">
          <div className="card bg-neutral-content border-1 w-60 h-60">
            <figure>
              <img
                src="https://img.daisyui.com/images/stock/photo-1572635148818-ef6fd45eb394.webp"
                className="rounded-box w-full h-full object-cover"
              />
            </figure>
          </div>
        </div>
        <div className="absolute right-[10%] top-[10%] z-30 scale-100 transition-all duration-540 ease-in-out group-hover:scale-103">
          <div className="card bg-neutral-content border-1 w-60 h-60">
            <div className="card-body flex-row items-center text-center justify-between">
              <p className="text-xs text-neutral truncate overflow-hidden">
                <strong>STABEN - Album 2025</strong>
              </p>
              {/* Open the modal using document.getElementById('ID').showModal() method */}
              <button
                className="btn btn-ghost btn-sm btn-circle"
                onClick={() => {
                  document.getElementById("album_modal").showModal()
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
              <dialog id="album_modal" className="modal">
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
              <img
                src="https://img.daisyui.com/images/stock/photo-1572635148818-ef6fd45eb394.webp"
                className="rounded-box w-full h-full object-cover"
              />
            </figure>
          </div>
        </div>
      </div>
    </a>
  )
}

export default AlbumCard
