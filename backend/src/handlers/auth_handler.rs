// Authentication HTTP handlers
// Register, login, and me endpoints

use actix_web::{web, HttpResponse, Responder};
use sqlx::PgPool;
use validator::Validate;
use actix_web::http::StatusCode;

use crate::services::{AuthService, RegisterRequest, LoginRequest};
use crate::middleware::AuthenticatedUser;

// POST /auth/register - Register new user
pub async fn register(
    pool: web::Data<PgPool>,
    req: web::Json<RegisterRequest>,
    config: web::Data<crate::config::AppConfig>,
) -> impl Responder {
    // Validate request
    if let Err(errors) = req.validate() {
        return HttpResponse::BadRequest().json(serde_json::json!({
            "success": false,
            "message": "Validation failed",
            "errors": errors.to_string()
        }));
    }

    let auth_service = AuthService::new(pool.get_ref().clone(), config.as_ref().clone());

    match auth_service.register(req.into_inner()).await {
        Ok(response) => HttpResponse::Created().json(serde_json::json!({
            "success": true,
            "data": response
        })),
        Err(e) => {
            let message = e.to_string();
            let status = if message.contains("already registered") {
                StatusCode::CONFLICT
            } else if message.contains("Invalid role") || message.contains("Invalid email") || message.contains("Password") {
                StatusCode::BAD_REQUEST
            } else {
                StatusCode::INTERNAL_SERVER_ERROR
            };

            HttpResponse::build(status).json(serde_json::json!({
                "success": false,
                "message": message
            }))
        }
    }
}

// POST /auth/login - Login user
pub async fn login(
    pool: web::Data<PgPool>,
    req: web::Json<LoginRequest>,
    config: web::Data<crate::config::AppConfig>,
) -> impl Responder {
    // Validate request
    if let Err(errors) = req.validate() {
        return HttpResponse::BadRequest().json(serde_json::json!({
            "success": false,
            "message": "Validation failed",
            "errors": errors.to_string()
        }));
    }

    let auth_service = AuthService::new(pool.get_ref().clone(), config.as_ref().clone());

    match auth_service.login(req.into_inner()).await {
        Ok(response) => HttpResponse::Ok().json(serde_json::json!({
            "success": true,
            "data": response
        })),
        Err(e) => {
            let message = e.to_string();
            let status = if message.contains("Invalid email or password") {
                StatusCode::UNAUTHORIZED
            } else {
                StatusCode::INTERNAL_SERVER_ERROR
            };

            HttpResponse::build(status).json(serde_json::json!({
                "success": false,
                "message": message
            }))
        }
    }
}

// GET /auth/me - Get current user info (protected route)
pub async fn me(
    user: AuthenticatedUser,
) -> impl Responder {
    HttpResponse::Ok().json(serde_json::json!({
        "success": true,
        "data": {
            "id": user.id,
            "email": user.email,
            "role": user.role
        }
    }))
}
