/*
path: app/superadmin/page.tsx
tag: ["superadmin", "page", "server-component", "dynamic"]
role: Page serveur de l'espace superadmin. Dépend de la session (headers/cookies) → blocking route obligatoire. ⚠️ Next 16.4.5 : `instant = false` seul ignoré → on ajoute `await connection()` avant getSession(). ⚠️ redirect("/login") — le route group (auth) n'apparaît pas dans l'URL. Pas "/auth/login".
flow: connection() → getSession() → redirect("/auth/login") si null → <SuperAdminPage />.
*/

import React from 'react'

function page() {
  return (
    <div>page SuperAdmin</div>
  )
}

export default page