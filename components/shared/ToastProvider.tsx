/*
path :           components/shared/ToastProvider.tsx
tag :            ["shared", "toast", "provider", "client"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Wrapper du Toaster sonner avec réglages par défaut.
                 À placer une seule fois dans app/layout.tsx (ou (app)/layout.tsx).

                 ⚠️ Si tu utilises déjà <Toaster /> de sonner directement,
                 tu peux supprimer celui-ci et garder le tien. Sinon,
                 remplace ton <Toaster /> par <ToastProvider />.

userStories :    ["*en tant que développeur je veux un provider toast centralisé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      duration={4000}
      toastOptions={{
        className: "text-sm",
      }}
    />
  );
}