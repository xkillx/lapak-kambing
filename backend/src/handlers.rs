// HTTP handlers
// Auth, Products, etc.

use actix_web::{HttpResponse, Responder};

pub async fn health_check() -> impl Responder {
    HttpResponse::Ok().json(serde_json::json!({
        "status": "healthy",
        "service": "lapak-kambing-api",
        "version": "0.1.0"
    }))
}

// Placeholder handlers to be implemented in Day 2-5
// pub mod auth;
// pub mod products;
// pub mod upload;
