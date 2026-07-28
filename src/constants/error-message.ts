import { AppConfig } from "../config/config"
import {  AES_KEY_BYTES } from "./crypto"

export const AppError = {
    Crypto :{
        PRIVATE_KEY_MISSING: "Private key is missing during decryption.",
        PRIVATE_KEY_LENGTH: `Private key must be of ${AES_KEY_BYTES["AES-256-CBC"]} bytes for ${AppConfig.crypto.algo}.`,
        CIPHER_TEXT_MISSING: 'No ciphered data found to be decrypted.',
        GENERIC_ERROR: (err:string):string =>{
            return err === "" ? "Decryption failed." : `Decryption failed with error ${err}.`
        }

    },
    Authorization:{
        MISSING_AUTHORIZATION_HEADER: "Header does not have authorization header.",
        INVALID_AUTHORIZATION_HEADER: "Malformed authorization header.",
        EMPTY_BEARER_TOKEN: "Authorization header has empty bearer token.",
        MALFORMED_PAYLOAD: "Authorization payload is malformed.",
        TOKEN_EXPIRED: "Authorization token is expired."
    },
    Generic:{
        FILE_NOT_FOUND: (name:string, path:string):string =>{
            return (name !== "" && path !== "") ? `${name} not found at ${path}.`
                                                : "File not found." 
        },
        
    },
    Action:{
        ACTION_NOT_FOUND: (name:String) =>{
            return `Action ${name} not found in mappings`
        },
        INVALID_ACTION_PROTOTYPE: (path: string) =>{
            return `Class at ${path} must extend ActionBase`;
        },
        FAILED_LOAD_ACTION: (path: string) =>{
            return `Failed to load action from ${path}`;
        }
    }

}

export const SystemError = {
        EnvironmentConfig:{
        MISSING_ENVIRONMENT_VAR: (env_name: string):string =>{
            return env_name === "" ? "Missing required environment variable.":
                                    `Missing required environment variable ${env_name}.`
        }
    }
}