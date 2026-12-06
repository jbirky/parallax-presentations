// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A signed-in Clerk, for the tutorial screenshots only (vite.capture.mjs
// aliases @clerk/clerk-react to this file). The app builds in cloud mode, so
// the screenshots show what an account sees, with no Clerk and no server:
// capture.py answers /api itself.

export const ClerkProvider = ({ children }) => children
export const useAuth = () => ({ isLoaded: true, isSignedIn: true, userId: 'user_tutorial', getToken: async () => 'tutorial' })
export const SignedIn = ({ children }) => children
export const SignedOut = () => null
export const SignIn = () => null

// The avatar, with its menu left out. localStorage 'tutorial-avatar' ("SL
// #0f9d58": initials and a color) shows someone else signed in.
function avatar() {
  try {
    const [initials, color] = (localStorage.getItem('tutorial-avatar') || '').split(' ')
    if (initials) return { initials, color: color || '#0f9d58' }
  } catch { /* the usual one */ }
  return { initials: 'AR', color: '#1e60ff' }
}

// The account menu (client/src/components/AccountMenu.jsx) draws the avatar
// from the user's picture: here, the initials on their color
const avatarImage = () => {
  const { initials, color } = avatar()
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="${color}"/>`
    + `<text x="32" y="32" dy="0.35em" text-anchor="middle" fill="#fff" font-family="Inter, sans-serif" font-weight="600" font-size="26">${initials}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
export const useUser = () => ({
  isLoaded: true,
  user: { id: 'user_tutorial', fullName: 'Ada Rivera', primaryEmailAddress: { emailAddress: 'ada@example.edu' }, imageUrl: avatarImage() },
})
export const useClerk = () => ({ signOut: async () => {}, openUserProfile: () => {} })

export function UserButton() {
  const { initials, color } = avatar()
  return (
    <span aria-hidden="true" style={{
      display: 'inline-grid', placeItems: 'center', width: 32, height: 32, borderRadius: '50%',
      background: color, color: '#fff', font: '600 13px/1 Inter, sans-serif',
    }}>{initials}</span>
  )
}
UserButton.MenuItems = () => null
UserButton.Action = () => null
