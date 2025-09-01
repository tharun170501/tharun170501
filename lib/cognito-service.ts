import { CognitoUserPool, CognitoUser, AuthenticationDetails, CognitoUserAttribute } from "amazon-cognito-identity-js"
import { cognitoConfig } from "./aws-config"

// Initialize Cognito User Pool
const userPool = new CognitoUserPool({
  UserPoolId: cognitoConfig.userPoolId!,
  ClientId: cognitoConfig.clientId!,
})
// console.log(userPool)
export interface CognitoAuthResult {
  user: {
    id: string
    email: string
    username: string
    name?: string
    phoneNumber?: string
    verified: boolean
    role: "admin" | "customer"
  }
  accessToken: string
  idToken: string
  refreshToken: string
}

export class CognitoService {
  // Sign up new user
  static async signUp(email: string, password: string, name: string, phoneNumber?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const attributeList = [
        new CognitoUserAttribute({ Name: "email", Value: email }),
        new CognitoUserAttribute({ Name: "name", Value: name }),
      ]

      if (phoneNumber) {
        attributeList.push(new CognitoUserAttribute({ Name: "phone_number", Value: phoneNumber }))
      }

      // Set custom attribute for role (default to customer)
      attributeList.push(new CognitoUserAttribute({ Name: "custom:role", Value: "customer" }))

      userPool.signUp(email, password, attributeList, [], (err, result) => {
        if (err) {
          reject(new Error(err.message || "Sign up failed"))
          return
        }
        resolve()
      })
    })
  }

  // Sign in user
  static async signIn(email: string, password: string): Promise<CognitoAuthResult> {
    return new Promise((resolve, reject) => {
      const authenticationDetails = new AuthenticationDetails({
        Username: email,
        Password: password,
      })

      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      })

      cognitoUser.authenticateUser(authenticationDetails, {
        onSuccess: (result) => {
          const accessToken = result.getAccessToken().getJwtToken()
          const idToken = result.getIdToken().getJwtToken()
          const refreshToken = result.getRefreshToken().getToken()

          // Get user attributes
          cognitoUser.getUserAttributes((err, attributes) => {
            if (err) {
              reject(new Error(err.message || "Failed to get user attributes"))
              return
            }

            const userAttributes =
              attributes?.reduce(
                (acc, attr) => {
                  acc[attr.getName()] = attr.getValue()
                  return acc
                },
                {} as Record<string, string>,
              ) || {}

            const user = {
              id: result.getIdToken().payload.sub,
              email: userAttributes.email || email,
              username: userAttributes.name?.split(" ")[0] || email.split("@")[0],
              name: userAttributes.name,
              phoneNumber: userAttributes.phone_number,
              verified: userAttributes.email_verified === "true",
              role: (userAttributes["custom:role"] as "admin" | "customer") || "customer",
            }

            resolve({
              user,
              accessToken,
              idToken,
              refreshToken,
            })
          })
        },
        onFailure: (err) => {
          reject(new Error(err.message || "Authentication failed"))
        },
        newPasswordRequired: () => {
          reject(new Error("New password required"))
        },
      })
    })
  }

  // Sign out user
  static async signOut(): Promise<void> {
    const currentUser = userPool.getCurrentUser()
    if (currentUser) {
      currentUser.signOut()
    }
  }

  // Get current user
  static getCurrentUser(): CognitoUser | null {
    return userPool.getCurrentUser()
  }

  // Verify email with confirmation code
  static async confirmSignUp(email: string, confirmationCode: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      })

      cognitoUser.confirmRegistration(confirmationCode, true, (err) => {
        if (err) {
          reject(new Error(err.message || "Verification failed"))
          return
        }
        resolve()
      })
    })
  }

  // Resend confirmation code
  static async resendConfirmationCode(email: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      })

      cognitoUser.resendConfirmationCode((err) => {
        if (err) {
          reject(new Error(err.message || "Failed to resend code"))
          return
        }
        resolve()
      })
    })
  }

  // Forgot password
  static async forgotPassword(email: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      })

      cognitoUser.forgotPassword({
        onSuccess: () => resolve(),
        onFailure: (err) => reject(new Error(err.message || "Failed to send reset code")),
      })
    })
  }

  // Confirm password reset
  static async confirmPassword(email: string, confirmationCode: string, newPassword: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      })

      cognitoUser.confirmPassword(confirmationCode, newPassword, {
        onSuccess: () => resolve(),
        onFailure: (err) => reject(new Error(err.message || "Failed to reset password")),
      })
    })
  }

  // Get user session and refresh tokens if needed
  static async getCurrentSession(): Promise<CognitoAuthResult | null> {
    return new Promise((resolve) => {
      const currentUser = userPool.getCurrentUser()
      if (!currentUser) {
        resolve(null)
        return
      }

      currentUser.getSession((err: any, session: any) => {
        if (err || !session.isValid()) {
          resolve(null)
          return
        }

        const accessToken = session.getAccessToken().getJwtToken()
        const idToken = session.getIdToken().getJwtToken()
        const refreshToken = session.getRefreshToken().getToken()

        // Get user attributes
        currentUser.getUserAttributes((err, attributes) => {
          if (err) {
            resolve(null)
            return
          }

          const userAttributes =
            attributes?.reduce(
              (acc, attr) => {
                acc[attr.getName()] = attr.getValue()
                return acc
              },
              {} as Record<string, string>,
            ) || {}

          const user = {
            id: session.getIdToken().payload.sub,
            email: userAttributes.email || "",
            username: userAttributes.name?.split(" ")[0] || userAttributes.email?.split("@")[0] || "",
            name: userAttributes.name,
            phoneNumber: userAttributes.phone_number,
            verified: userAttributes.email_verified === "true",
            role: (userAttributes["custom:role"] as "admin" | "customer") || "customer",
          }

          resolve({
            user,
            accessToken,
            idToken,
            refreshToken,
          })
        })
      })
    })
  }
}
