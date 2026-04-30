// Rate limiting middleware
// Prevents abuse by limiting requests per IP/user

use actix_web::{
    dev::{Service, ServiceRequest, ServiceResponse, Transform},
    error::ErrorTooManyRequests,
    Error,
};
use futures_util::future::{ok, LocalBoxFuture, Ready};
use std::{
    collections::HashMap,
    sync::Arc,
    time::{Duration, Instant},
};
use tokio::sync::RwLock;

// Rate limit configuration
#[derive(Clone)]
pub struct RateLimitConfig {
    pub max_requests: usize,
    pub duration: Duration,
}

impl RateLimitConfig {
    // Auth endpoints: 5 attempts per minute per IP
    pub fn auth() -> Self {
        Self {
            max_requests: 5,
            duration: Duration::from_secs(60),
        }
    }

    // Upload endpoint: 10 uploads per hour per user
    pub fn upload() -> Self {
        Self {
            max_requests: 10,
            duration: Duration::from_secs(3600),
        }
    }

    // Search: 100 req/min per IP
    pub fn search() -> Self {
        Self {
            max_requests: 100,
            duration: Duration::from_secs(60),
        }
    }

    // General: 60 req/min per IP
    pub fn general() -> Self {
        Self {
            max_requests: 60,
            duration: Duration::from_secs(60),
        }
    }
}

// Request tracker for a single key (IP or user ID)
#[derive(Clone)]
struct RequestTracker {
    count: usize,
    window_start: Instant,
}

// In-memory rate limit storage
#[derive(Clone)]
struct RateLimitStorage {
    // IP-based limits
    ip_limits: Arc<RwLock<HashMap<String, RequestTracker>>>,
    // User-based limits
    user_limits: Arc<RwLock<HashMap<String, RequestTracker>>>,
}

impl RateLimitStorage {
    fn new() -> Self {
        Self {
            ip_limits: Arc::new(RwLock::new(HashMap::new())),
            user_limits: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    async fn check_ip_limit(&self, key: &str, config: &RateLimitConfig) -> bool {
        let mut limits = self.ip_limits.write().await;
        let now = Instant::now();

        let tracker = limits.entry(key.to_string()).or_insert(RequestTracker {
            count: 0,
            window_start: now,
        });

        // Reset if window expired
        if now.duration_since(tracker.window_start) >= config.duration {
            tracker.count = 0;
            tracker.window_start = now;
        }

        // Check limit
        if tracker.count >= config.max_requests {
            false
        } else {
            tracker.count += 1;
            true
        }
    }

    async fn check_user_limit(&self, key: &str, config: &RateLimitConfig) -> bool {
        let mut limits = self.user_limits.write().await;
        let now = Instant::now();

        let tracker = limits.entry(key.to_string()).or_insert(RequestTracker {
            count: 0,
            window_start: now,
        });

        // Reset if window expired
        if now.duration_since(tracker.window_start) >= config.duration {
            tracker.count = 0;
            tracker.window_start = now;
        }

        // Check limit
        if tracker.count >= config.max_requests {
            false
        } else {
            tracker.count += 1;
            true
        }
    }
}

// Rate limiting middleware
pub struct RateLimitMiddleware {
    storage: RateLimitStorage,
    config: RateLimitConfig,
}

impl RateLimitMiddleware {
    pub fn new(config: RateLimitConfig) -> Self {
        Self {
            storage: RateLimitStorage::new(),
            config,
        }
    }
}

impl<S, B> Transform<S, ServiceRequest> for RateLimitMiddleware
where
    S: Service<ServiceRequest, Response = ServiceResponse<B>, Error = Error> + 'static,
    S::Future: 'static,
    B: 'static,
{
    type Response = ServiceResponse<B>;
    type Error = Error;
    type Transform = RateLimitMiddlewareService<S>;
    type InitError = ();
    type Future = Ready<Result<Self::Transform, Self::InitError>>;

    fn new_transform(&self, service: S) -> Self::Future {
        ok(RateLimitMiddlewareService {
            service: std::sync::Arc::new(service),
            storage: self.storage.clone(),
            config: self.config.clone(),
        })
    }
}

pub struct RateLimitMiddlewareService<S> {
    service: std::sync::Arc<S>,
    storage: RateLimitStorage,
    config: RateLimitConfig,
}

impl<S, B> Service<ServiceRequest> for RateLimitMiddlewareService<S>
where
    S: Service<ServiceRequest, Response = ServiceResponse<B>, Error = Error> + 'static,
    S::Future: 'static,
    B: 'static,
{
    type Response = ServiceResponse<B>;
    type Error = Error;
    type Future = LocalBoxFuture<'static, Result<Self::Response, Self::Error>>;

    fn poll_ready(
        &self,
        ctx: &mut std::task::Context<'_>,
    ) -> std::task::Poll<Result<(), Self::Error>> {
        self.service.poll_ready(ctx)
    }

    fn call(&self, req: ServiceRequest) -> Self::Future {
        // Extract client IP before consuming request
        let peer_addr = req.peer_addr().map(|addr| addr.ip().to_string()).unwrap_or_else(|| "unknown".to_string());
        let storage = self.storage.clone();
        let config = self.config.clone();

        // Clone the Arc service
        let service = self.service.clone();

        Box::pin(async move {
            // Get the key for rate limiting
            let key = format!("ip:{}", peer_addr);

            // Check rate limit
            let allowed = storage.check_ip_limit(&key, &config).await;

            if !allowed {
                return Err(ErrorTooManyRequests("Rate limit exceeded. Try again later").into());
            }

            // Forward to service
            service.call(req).await
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rate_limit_config() {
        let config = RateLimitConfig::auth();
        assert_eq!(config.max_requests, 5);
        assert_eq!(config.duration.as_secs(), 60);
    }
}
