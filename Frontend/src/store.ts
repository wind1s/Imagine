import { atom } from "nanostores"
import { User } from "@auth0/auth0-react"

export const auth0User = atom(<User | null>null)
