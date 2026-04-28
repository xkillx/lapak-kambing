// HTTP handlers
// Auth, Products, etc.

use actix_web::{HttpResponse, Responder};

pub mod auth_handler;

pub async fn health_check() -> impl Responder {
    HttpResponse::Ok().json(serde_json::json!({
        "status": "healthy",
        "service": "lapak-kambing-api",
        "version": "0.1.0"
    }))
}

pub use auth_handler::{register, login, me};
