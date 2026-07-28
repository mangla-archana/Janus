import { AppConfig } from "../config/config";
import { AppError } from "../constants/error-message";
import { decrypt as decryptToken } from "../utils/crypto-utils";
import { type AuthResult } from "./AuthResult";
import { ExecutionContext } from "./ExecutionContext";

export async function authenticate (authHeader: string | null): Promise<AuthResult> {
    if (!authHeader)
        return {isValid:false,error: AppError.Authorization.MISSING_AUTHORIZATION_HEADER}
    if (!authHeader.startsWith("Bearer "))
        return {isValid:false,error: AppError.Authorization.INVALID_AUTHORIZATION_HEADER}
    
    const token = authHeader.substring("Bearer ".length).trim();
    let executionContext:ExecutionContext;
    if (!token)
        return {isValid:false,error: AppError.Authorization.EMPTY_BEARER_TOKEN};

    try {
        const encryptionKey = AppConfig.crypto.privatekey || "";
        const algo = AppConfig.crypto.algo || "";
        const iv = "";
        const decryptedToken = await decryptToken(token, encryptionKey, iv);       
        const payloadParts = decryptedToken.split("|");
        if (payloadParts.length !== 3)
            return {isValid:false, error: AppError.Authorization.MALFORMED_PAYLOAD};
        const [actionName, uid, expStr] = payloadParts;
        const exp = new Date(String(expStr));
        if (!actionName || !uid || isNaN(exp.getTime()))
            return {isValid:false, error: AppError.Authorization.MALFORMED_PAYLOAD, payload:decryptedToken};
        if (exp.getTime () <= (new Date().getTime ()))
            return {isValid:false, error:AppError.Authorization.TOKEN_EXPIRED, payload:decryptedToken};

        return {isValid:true, payload:decryptedToken};
    }
    catch (err:any) {
        return {isValid:false,error: String(err)}
    }
}