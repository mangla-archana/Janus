import crypto from "crypto";
import { AppError } from "../constants/error-message";
import { AppConfig } from "../config/config";
import { AES_BLOCK_SIZE, AES_KEY_BYTES } from "../constants/crypto";

export async function decrypt (cipherText: string, key:string, iv?:string): Promise<string> {

    try{
        if(!cipherText)
             throw new Error(AppError.Crypto.CIPHER_TEXT_MISSING);
        if (!key)
            throw new Error(AppError.Crypto.PRIVATE_KEY_MISSING);
        if (key.length !== AES_KEY_BYTES[AppConfig.crypto.algo])
            throw new Error(AppError.Crypto.PRIVATE_KEY_LENGTH)

        const ivBuffer = iv ? Buffer.from(iv, "utf-8")
                            : Buffer.alloc(AES_BLOCK_SIZE, 0);                 
        const decipher = crypto.createDecipheriv(AppConfig.crypto.algo.toLowerCase(), 
                                                 Buffer.from(key, "utf-8"),
                                                 ivBuffer);
        let decrypted = decipher.update (cipherText, "base64", "utf-8");
        decrypted += decipher.final("utf-8");
        return decrypted;
    } catch (err: any) {
        throw new Error(AppError.Crypto.GENERIC_ERROR(err));
    }
}