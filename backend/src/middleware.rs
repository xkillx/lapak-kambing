// Custom middleware
// JWT auth, rate limiting, error handling

pub mod auth_middleware;
pub mod rate_limit;

pub use auth_middleware::AuthenticatedUser;
pub use rate_limit::{RateLimitMiddleware, RateLimitConfig};
