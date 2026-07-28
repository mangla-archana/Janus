export interface CompassRepository {
    identifier: string
    category: string
    entity: string
    entityID: string
    name: string
    displayName: string
    folderPath: string
    fileType: string
    fileSize: number
    createdDate: string
    createdBy: string
    modifiedDate: string
    fileCount: number
    isPrivate: boolean
    content: string
    link: string
    createdByDesc: string
    fileSizeDesc: string
    fileTypeDesc: string
	isOutdated?: boolean
}

export interface ARCRepository {
    Identifier: string
    Category: string
    Entity: string
    EntityId: string
    Name: string
    DisplayName: string
    FolderPath: string
    FileType: string
    FileSize: number
    CreatedDate: string
    CreatedBy: string
    ModifiedDate: string
    FileCount: number
    Private: boolean
    Content: string
    Link: string
    CreatedByDesc: string
    FileSizeDesc: string
    FileTypeDesc: string
    TempGUID?: string
    Deleted?: boolean
    isOutdated?: boolean
}