import { z } from "zod";
import type { CompassFileTask, ARCFileTask } from "../models/filetask";

export const ArcFileTaskSchema = z.array(z.object({
    fileTaskID: z.number().nullable(),
    Id: z.number().nullable(),
    Topic: z.string().nullable(),
    AgentFileID: z.number().nullable(),
    agent: z.string().nullable(),
    AgentID: z.string().nullable(),
    FileNumber: z.string().nullable(),
    productDesc: z.string().nullable(),
    DueDateTime: z.date().nullable(),
    searchDueDate: z.date().nullable(),
    policyDueDate: z.date().nullable(),
    FileID: z.string().nullable(),
    AssignedTo: z.string().nullable(),
    AssignedToName: z.string().nullable(),
    assignedDate: z.date().nullable(),
    Category: z.string().nullable(),
    Status: z.string().nullable(),
    ImportantNote: z.string().nullable(),
    ImportantNotePlainText: z.string().nullable(),
    StartDateTime: z.date().nullable(),
    EndDateTime: z.date().nullable(),
    cost: z.number().nullable(),
    Posted: z.boolean().nullable(),
    stateID: z.string().nullable(),
    propertyType: z.string().nullable(),
    subDivision: z.string().nullable(),
    propertyAddr: z.string().nullable(),
    countyDesc: z.string().nullable(),
    AgentName: z.string().nullable(),
    isFileHold: z.boolean().nullable(),
}))

const stripZ = (value: any) => {
  if (!value) return null;

  // If it's a JS Date → convert to ISO and remove ending Z
  if (value instanceof Date) {
    return value.toISOString().slice(0, -1);
  }

  // If it's a string → remove ending Z
  if (typeof value === "string" && value.endsWith("Z")) {
    return value.slice(0, -1);
  }

  return value;
};

export const ArcToCompassSchema = ArcFileTaskSchema.transform(
    (repos): CompassFileTask[] => repos.map((repo) => ({
        fileTaskID: repo.fileTaskID || 0,
        ID: repo.Id || 0,
        Task: repo.Topic || "",
        AgentFileId: repo.AgentFileID || 0,
        Agent: repo.agent || "",
        AgentID: repo.AgentID || "",
        FileNumber: repo.FileNumber || "",
        Product: repo.productDesc || "",
        DueDate: stripZ(repo.DueDateTime) || null,
        SearchDueDate: stripZ(repo.searchDueDate) || null,
        PolicyDueDate: stripZ(repo.policyDueDate) || null,
        FileId: repo.FileID || "",
        AssignedTo: repo.AssignedTo || "",
        AssignedToName: repo.AssignedToName || "",
        AssignedDate: repo.assignedDate || null,
        Queue: repo.Category || "",
        Status: repo.Status || "",
        ImportantNote: repo.ImportantNote || "",
        ImportantNotePlainText: repo.ImportantNotePlainText || "",
        StartDateTime: stripZ(repo.StartDateTime) || null,
        EndDateTime: stripZ(repo.EndDateTime) || null,
        cost: repo.cost || 0,
        posted: repo.Posted || false,
        stateID: repo.stateID || "",
        propertyType: repo.propertyType || "",
        subDivision: repo.subDivision || "",
        propertyAddr: repo.propertyAddr || "",
        countyDesc: repo.countyDesc || "",
        agentname: repo.AgentName || "",
        isFileHold: repo.isFileHold || false,
    }))
)

export const CompassFileTaskSchema = z.array(z.object({
    fileTaskID: z.number().nullable(),
    ID: z.number().nullable(),
    Task: z.string().nullable(),
    AgentFileId: z.number().nullable(),
    Agent: z.string().nullable(),
    AgentID: z.string().nullable(),
    FileNumber: z.string().nullable(),
    Product: z.string().nullable(),
    DueDate: z.date().nullable(),
    SearchDueDate: z.date().nullable(),
    PolicyDueDate: z.date().nullable(),
    FileId: z.string().nullable(),
    AssignedTo: z.string().nullable(),
    AssignedToName: z.string().nullable(),
    AssignedDate: z.date().nullable(),
    Queue: z.string().nullable(),
    Status: z.string().nullable(),
    ImportantNote: z.string().nullable(),
    ImportantNotePlainText: z.string().nullable(),
    StartDateTime: z.date().nullable(),
    EndDateTime: z.date().nullable(),
    cost: z.number().nullable(),
    posted: z.boolean().nullable(),
    stateID: z.string().nullable(),
    propertyType: z.string().nullable(),
    subDivision: z.string().nullable(),
    propertyAddr: z.string().nullable(),
    countyDesc: z.string().nullable(),
    agentname: z.string().nullable(),
    isFileHold: z.boolean().nullable(),
}))

export const CompasstoArcSchema = CompassFileTaskSchema.transform(
    (repos): ARCFileTask[] => repos.map((repo) => ({
        fileTaskID: repo.fileTaskID || 0,
        Id: repo.ID || 0,
       Topic: repo.Task || "",
        AgentFileID: repo.AgentFileId || 0,
        agent: repo.Agent || "",
        AgentID: repo.AgentID || "",
        FileNumber: repo.FileNumber || "",
        productDesc: repo.Product || "",
        DueDateTime: repo.DueDate || null,
        searchDueDate: repo.SearchDueDate || null,
        policyDueDate: repo.PolicyDueDate || null,
        FileID: repo.FileId || "",
        AssignedTo: repo.AssignedTo || "",
        AssignedToName: repo.AssignedToName || "",
        assignedDate: repo.AssignedDate || null,
        Category: repo.Queue || "",
        Status: repo.Status || "",
        ImportantNote: repo.ImportantNote || "",
        ImportantNotePlainText: repo.ImportantNotePlainText || "",
        StartDateTime: repo.StartDateTime || null,
        EndDateTime: repo.EndDateTime || null,
        cost: repo.cost || 0,
        Posted: repo.posted || false,
        stateID: repo.stateID || "",
        propertyType: repo.propertyType || "",
        subDivision: repo.subDivision || "",
        propertyAddr: repo.propertyAddr || "",
        countyDesc: repo.countyDesc || "",
        AgentName: repo.agentname || "",
        isFileHold: repo.isFileHold || false,
    }))
)