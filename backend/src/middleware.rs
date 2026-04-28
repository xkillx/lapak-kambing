// Custom middleware
// JWT auth, rate limiting, error handling

pub mod auth_middleware;

pub use auth_middleware::AuthenticatedUser;
