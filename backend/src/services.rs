// Business logic services
// Auth service, product service, etc.

pub mod auth_service;
pub mod product_service;

pub use auth_service::{AuthService, Claims, RegisterRequest, LoginRequest};
