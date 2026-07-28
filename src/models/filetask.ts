export interface CompassFileTask {
    fileTaskID: number
    ID: number
    Task: string
    AgentFileId: number
    Agent: string
    AgentID: string
    FileNumber: string
    Product: string
    DueDate: Date | null
    SearchDueDate: Date | null
    PolicyDueDate: Date | null
    FileId: string
    AssignedTo: string
    AssignedToName: string
    AssignedDate: Date | null
    Queue: string
    Status: string
    ImportantNote: string
    ImportantNotePlainText: string
    StartDateTime: Date | null
    EndDateTime: Date | null
    cost: number
    posted: boolean
    stateID: string
    propertyType: string
    subDivision: string
    propertyAddr: string
    countyDesc: string
    agentname: string
    isFileHold: boolean
    unpostedInvoiceAmt?: number
    postedInvoiceAmt?: number
    OfficeID?: number
    Order?: number
    VendorName?: string
    VendorID?: string
    VendorPrice?: number
    VendorFlag?: boolean
    glaccount?: string
    glaccountDesc?: string
    apInvID?: number
    apVoucherID?: number
    completedDate?: string
    invoiceNumber?: string
    invoiceDate?: string
    username?: string
    amount?: number
    refID?: string
}

export interface ARCFileTask {
    fileTaskID: number
    Id: number
    Topic: string
    AgentFileID: number
    agent: string
    AgentID: string
    FileNumber: string
    productDesc: string
    DueDateTime: Date | null
    searchDueDate: Date | null
    policyDueDate: Date | null
    FileID: string
    AssignedTo: string
    AssignedToName: string
    assignedDate: Date | null
    Category: string
    Status: string
    ImportantNote: string
    ImportantNotePlainText: string
    StartDateTime: Date | null
    EndDateTime: Date | null
    cost: number
    Posted: boolean
    stateID: string
    propertyType: string
    subDivision: string
    propertyAddr: string
    countyDesc: string
    AgentName: string
    isFileHold: boolean
    OrderId?: string
    Source?: string
}