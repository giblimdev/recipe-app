/*
path :           app/api/upload/route.ts
tag :            ["api", "upload", "image", "route"]
projectId:       <UltimateBaseApp>
type:            route
generic:         false

role:            API Route d'upload d'image minimaliste. Reçoit un
                 multipart/form-data avec un champ `file`, valide le MIME
                 et la taille, écrit le fichier dans /public/uploads/,
                 retourne { url: "/uploads/<basename>" }.
                 ⚠️ PAS de `export const runtime = "nodejs"` :
                 incompatible avec `cacheComponents: true` (Next 16).
                 Next.js détecte Node.js automatiquement grâce à l'import
                 de `node:fs/promises`.

flow:            POST /api/upload → formData.get("file") → validate
                 (mime ∈ {jpeg,png,webp,gif}, size ≤ 5 Mo) → mkdir
                 public/uploads → writeFile → { url }.

ecosystem:       Recipe = [
                   "@/app/api/upload/route.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload.tsx",
                 ]
relatedFiles:    ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ui/image-upload.tsx"]
imports:         ["node:fs/promises", "node:path", "node:crypto", "next/server"]
exports:         ["POST"]

userStories:     ["*en tant qu'utilisateur je veux uploader une image de recette et récupérer son URL"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

// ⚠️ AUCUN `export const runtime` ici.
// Interdit par cacheComponents (Next 16). Next choisit Node.js tout seul
// parce qu'on importe `node:fs/promises`.

const MAX_SIZE = 5 * 1024 * 1024; // 5 Mo (doit matcher maxSizeMB du composant)

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Champ 'file' manquant ou invalide." },
        { status: 400 },
      );
    }

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format non supporté (JPEG, PNG, WEBP, GIF)." },
        { status: 400 },
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "L'image ne peut pas dépasser 5 Mo." },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const filename = `${randomUUID()}.${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(uploadsDir, filename);

    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(filePath, bytes);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Upload impossible : ${error.message}`
            : "Upload impossible.",
      },
      { status: 500 },
    );
  }
}