export const AES_KEY_BYTES: Record<string, Number> = {
    "AES-128-CBC": 16,
    "AES-192-CBC": 24,
    "AES-256-CBC": 32
} as const

export const AES_BLOCK_SIZE = 16;