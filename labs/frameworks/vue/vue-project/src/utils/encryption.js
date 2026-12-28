import CryptoJS from 'crypto-js'
import JSEncrypt from 'jsencrypt'

// Encryption utility class with enhanced security
export class EncryptionService {
  constructor() {
    this.algorithm = 'AES-256-CBC'
    this.ivLength = 16
    this.saltLength = 16
    this.iterations = 10000
    this.keySize = 256 / 32 // 256 bits in words
  }

  // Generate RSA key pair for user with increased key size
  generateKeyPair() {
    const crypt = new JSEncrypt({ default_key_size: 2048 }) // Stronger key size
    crypt.getKey()
    
    return {
      publicKey: crypt.getPublicKey(),
      privateKey: crypt.getPrivateKey()
    }
  }

  // Encrypt data with AES using user's private key and additional security measures
  encryptData(data, userPrivateKey) {
    try {
      // Generate a random salt
      const salt = CryptoJS.lib.WordArray.random(this.saltLength)
      
      // Generate a random IV
      const iv = CryptoJS.lib.WordArray.random(this.ivLength)
      
      // Generate a random AES key
      const aesKey = CryptoJS.lib.WordArray.random(32)
      
      // Derive a key from the AES key and salt
      const derivedKey = CryptoJS.PBKDF2(
        aesKey.toString(), 
        salt, 
        {
          keySize: this.keySize,
          iterations: this.iterations,
          hasher: CryptoJS.algo.SHA256
        }
      )
      
      // Encrypt the data with AES
      const encrypted = CryptoJS.AES.encrypt(
        JSON.stringify(data), 
        derivedKey, 
        {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        }
      )
      
      // Combine IV and ciphertext
      const encryptedMessage = salt.toString() + iv.toString() + encrypted.toString()
      
      // Encrypt the AES key with user's private key (RSA)
      const crypt = new JSEncrypt()
      crypt.setPrivateKey(userPrivateKey)
      const encryptedKey = crypt.encrypt(aesKey.toString())
      
      return {
        data: encryptedMessage,
        key: encryptedKey,
        version: '2' // Version for future compatibility
      }
    } catch (error) {
      console.error('Encryption error:', error)
      throw new Error('Encryption failed')
    }
  }

  // Decrypt data with enhanced security
  decryptData(encryptedData, userPrivateKey) {
    try {
      const crypt = new JSEncrypt()
      crypt.setPrivateKey(userPrivateKey)
      
      // Decrypt the AES key
      const aesKey = crypt.decrypt(encryptedData.key)
      if (!aesKey) {
        throw new Error('Failed to decrypt AES key')
      }
      
      // Check if we're using the new encryption version
      if (encryptedData.version === '2') {
        // Extract salt, IV and ciphertext
        const saltString = encryptedData.data.substr(0, this.saltLength * 2)
        const ivString = encryptedData.data.substr(
          this.saltLength * 2, 
          this.ivLength * 2
        )
        const cipherText = encryptedData.data.substr(
          (this.saltLength + this.ivLength) * 2
        )
        
        const salt = CryptoJS.enc.Hex.parse(saltString)
        const iv = CryptoJS.enc.Hex.parse(ivString)
        
        // Derive the key
        const derivedKey = CryptoJS.PBKDF2(
          aesKey, 
          salt, 
          {
            keySize: this.keySize,
            iterations: this.iterations,
            hasher: CryptoJS.algo.SHA256
          }
        )
        
        // Decrypt the data
        const decrypted = CryptoJS.AES.decrypt(
          cipherText, 
          derivedKey, 
          {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
          }
        )
        
        return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8))
      } else {
        // Legacy decryption (for backward compatibility)
        const decrypted = CryptoJS.AES.decrypt(
          encryptedData.data, 
          aesKey, 
          {
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
          }
        )
        
        return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8))
      }
    } catch (error) {
      console.error('Decryption error:', error)
      throw new Error('Decryption failed')
    }
  }

  // Hash password with salt and iterations
  hashPassword(password, salt = null) {
    // Generate a random salt if not provided
    const passwordSalt = salt || CryptoJS.lib.WordArray.random(16).toString()
    
    // Hash the password with PBKDF2
    const hashedPassword = CryptoJS.PBKDF2(
      password, 
      passwordSalt, 
      {
        keySize: 8, // 256 bits
        iterations: this.iterations,
        hasher: CryptoJS.algo.SHA256
      }
    ).toString()
    
    // Return the salt and hashed password
    return {
      salt: passwordSalt,
      hash: hashedPassword
    }
  }
  
  // Verify a password against a stored hash
  verifyPassword(password, storedHash, storedSalt) {
    const result = this.hashPassword(password, storedSalt)
    return result.hash === storedHash
  }
}

export const encryptionService = new EncryptionService() 