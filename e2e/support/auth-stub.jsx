// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Jessica Birky

// Clerk, for the specs in e2e/app only (vite.app.mjs aliases
// @clerk/clerk-react to this file): signed in as the user in localStorage
// 'e2e-user', whose id is also the token. The test server
// (server/test/helpers.js) takes it as one. When prod moves to Better Auth,
// this is the file to change.

const id = () => { try { return localStorage.getItem('e2e-user') || 'e2e-user' } catch { return 'e2e-user' } }
// The same function each render: the app's effects depend on it
const getToken = async () => id()

export const ClerkProvider = ({ children }) => children
export const useAuth = () => ({ isLoaded: true, isSignedIn: true, userId: id(), getToken })
export const useUser = () => ({
  isLoaded: true,
  user: { id: id(), fullName: id(), primaryEmailAddress: { emailAddress: `${id()}@test.local` }, imageUrl: null },
})
export const useClerk = () => ({ signOut: async () => {}, openUserProfile: () => {} })
export const SignedIn = ({ children }) => children
export const SignedOut = () => null
export const SignIn = () => null
export const UserButton = () => null
