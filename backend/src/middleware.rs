// Custom middleware
// JWT auth, rate limiting, error handling

use actix_web::{Error, FromRequest, HttpRequest};
use std::future::Future;
use std::pin::Pin;

// JWT middleware to be implemented in Day 2

// Rate limiting middleware to be implemented in Day 6

pub struct AuthenticatedUser {
    pub id: String,
    pub email: String,
    pub role: String,
}

impl FromRequest for AuthenticatedUser {
    type Error = Error;
    type Future = Pin<Box<dyn Future<Output = Result<Self, Error>>>>;

    fn from_request(_req: &HttpRequest, _: &mut actix_web::dev::Payload) -> Self::Future {
        // Placeholder - to be implemented in Day 2
        Box::pin(async move {
            Ok(AuthenticatedUser {
                id: "".to_string(),
                email: "".to_string(),
                role: "".to_string(),
            })
        })
    }
}
