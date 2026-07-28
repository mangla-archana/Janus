import { z } from "zod";
import type { CompassRepository, ARCRepository } from "../models/repository";

//Model mapping from ARC to Compass
export const ArcRepositorySchema = z.array(z.object({
    Identifier: z.string().nullable(),
    Category: z.string().nullable(),
    Entity: z.string().nullable(),
    EntityId: z.string().nullable(),
    Name: z.string().nullable(),
    DisplayName: z.string().nullable(),
    FolderPath: z.string().nullable(),
    FileType: z.string().nullable(),
    FileTypeDesc: z.string().nullable(),
    FileSize: z.number().nullable(),
    FileSizeDesc: z.string().nullable(),
    CreatedDate: z.string().nullable(),
    CreatedBy: z.string().nullable(),
    CreatedByDesc: z.string().nullable(),
    ModifiedDate: z.string().nullable(),
    FileCount: z.number().nullable(),
    Private: z.boolean().nullable(),
    Link: z.string().nullable(),
    Content: z.string().nullable(),
    isOutdated: z.boolean().nullable()
}))

export const ArcToCompassSchema = ArcRepositorySchema.transform(
    (repos): CompassRepository[] => repos.map((repo) => ({
        identifier: repo.Identifier || "",
    category: repo.Category  || "",
    entity: repo.Entity || "",
    entityID: repo.EntityId || "",
    name: repo.Name || "",
    displayName: repo.DisplayName || "",
    folderPath: repo.FolderPath || "",
    fileType: repo.FileType || "",
    fileSize: Number(repo.FileSize?.toFixed(2)) || 0.0,
    fileSizeDesc: repo.FileSizeDesc || "",
    fileTypeDesc: repo.FileTypeDesc || "",
    createdDate: repo.CreatedDate || "",
    createdBy: repo.CreatedBy || "",
    createdByDesc: repo.CreatedByDesc || "",
    modifiedDate: repo.ModifiedDate || "",
    fileCount: repo.FileCount || 0,
    isPrivate: repo.Private || false,
    link: repo.Link || "",
    content: repo.Content || "",
    isOutdated: repo.isOutdated || false
    }))
)

//Model mapping from ARC to Compass
export const CompassRepositorySchema = z.array(z.object({
    identifier: z.string().nullable(),
    category: z.string().nullable(),
    entity: z.string().nullable(),
    entityID: z.string().nullable(),
    name: z.string().nullable(),
    displayName: z.string().nullable(),
    folderPath: z.string().nullable(),
    fileType: z.string().nullable(),
    fileTypeDesc: z.string().nullable(),
    fileSize: z.number().nullable(),
    fileSizeDesc: z.string().nullable(),
    createdDate: z.string().nullable(),
    createdBy: z.string().nullable(),
    createdByDesc: z.string().nullable(),
    modifiedDate: z.string().nullable(),
    fileCount: z.number().nullable(),
    isPrivate: z.boolean().nullable(),
    link: z.string().nullable(),
    content: z.string().nullable(),
    isOutdated: z.boolean().nullable()
}))

export const CompasstoArcSchema = CompassRepositorySchema.transform(
    (repos): ARCRepository[] => repos.map((repo) => ({
       Identifier: repo.identifier || "",
    Category: repo.category  || "",
    Entity: repo.entity || "",
    EntityId: repo.entityID || "",
    Name: repo.name || "",
    DisplayName: repo.displayName || "",
    FolderPath: repo.folderPath || "",
    FileType: repo.fileType || "",
    FileSize: repo.fileSize || 0,
    FileSizeDesc: repo.fileSizeDesc || "",
    FileTypeDesc: repo.fileTypeDesc || "",
    CreatedDate: repo.createdDate || "",
    CreatedBy: repo.createdBy || "",
    CreatedByDesc: repo.createdByDesc || "",
    ModifiedDate: repo.modifiedDate || "",
    FileCount: repo.fileCount || 0,
    Private: repo.isPrivate || false,
    Link: repo.link || "",
    Content: repo.content || "",
    isOutdated: repo.isOutdated || false
    }))
)