// JWT Authentication middleware
// Extracts and validates JWT token from Authorization header

use actix_web::{dev::Payload, Error, FromRequest, HttpRequest};
use std::future::{ready, Ready};

use crate::services::Claims;

pub struct AuthenticatedUser {
    pub id: String,
    pub email: String,
    pub role: String,
}

impl FromRequest for AuthenticatedUser {
    type Error = Error;
    type Future = Ready<Result<Self, Self::Error>>;

    fn from_request(req: &HttpRequest, _: &mut Payload) -> Self::Future {
        // Get the JWT secret from app data
        let jwt_secret = req.app_data::<actix_web::web::Data<String>>()
            .map(|data| data.as_ref().clone())
            .unwrap_or_else(|| std::env::var("JWT_SECRET").unwrap_or_else(|_| "your-secret-key-change-in-production".to_string()));

        // Extract token from Authorization header
        let auth_header = req.headers().get("Authorization");

        let token = match auth_header {
            Some(header) => {
                let header_str = match header.to_str() {
                    Ok(s) => s,
                    Err(_) => {
                        return ready(Err(actix_web::error::ErrorUnauthorized(
                            "Invalid Authorization header format"
                        )))
                    }
                };

                if !header_str.starts_with("Bearer ") {
                    return ready(Err(actix_web::error::ErrorUnauthorized(
                        "Missing Bearer token"
                    )));
                }

                header_str[7..].to_string()
            }
            None => {
                return ready(Err(actix_web::error::ErrorUnauthorized(
                    "Missing Authorization header"
                )))
            }
        };

        // Verify token
        let claims = match jsonwebtoken::decode::<Claims>(
            &token,
            &jsonwebtoken::DecodingKey::from_secret(jwt_secret.as_bytes()),
            &jsonwebtoken::Validation::default(),
        ) {
            Ok(data) => data.claims,
            Err(_) => {
                return ready(Err(actix_web::error::ErrorUnauthorized(
                    "Invalid or expired token"
                )))
            }
        };

        ready(Ok(AuthenticatedUser {
            id: claims.sub,
            email: claims.email,
            role: claims.role,
        }))
    }
}
