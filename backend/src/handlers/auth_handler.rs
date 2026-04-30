// Authentication HTTP handlers
// Register, login, and me endpoints

use actix_web::{web, HttpResponse, Responder};
use sqlx::PgPool;
use validator::Validate;
use actix_web::http::StatusCode;

use crate::services::{AuthService, RegisterRequest, LoginRequest};
use crate::middleware::AuthenticatedUser;
use crate::errors::ErrorResponse;

// POST /auth/register - Register new user
pub async fn register(
    pool: web::Data<PgPool>,
    req: web::Json<RegisterRequest>,
    config: web::Data<crate::config::AppConfig>,
) -> impl Responder {
    // Validate request
    if let Err(errors) = req.validate() {
        let mut error_map = std::collections::HashMap::new();

        for (field, field_errors) in errors.errors() {
            let messages: Vec<String> = match field_errors {
                validator::ValidationErrorsKind::Field(errors) => {
                    errors.iter().map(|e| {
                        if let Some(msg) = &e.message {
                            msg.to_string()
                        } else {
                            match e.code.as_ref() {
                                "email" => "Format email tidak valid".to_string(),
                                _ => format!("Validasi gagal untuk field {}", field),
                            }
                        }
                    }).collect()
                }
                _ => vec!["Validasi gagal".to_string()],
            };

            error_map.insert(field.to_string(), messages);
        }

        return HttpResponse::BadRequest().json(ErrorResponse {
            success: false,
            message: "Validasi input gagal".to_string(),
            errors: Some(error_map),
        });
    }

    // Additional validation
    if let Err(_) = crate::validators::validate_password_strength(&req.password) {
        let mut error_map = std::collections::HashMap::new();
        error_map.insert("password".to_string(), vec![
            "Password harus minimal 8 karakter dengan kombinasi huruf besar, huruf kecil, dan angka".to_string()
        ]);
        return HttpResponse::BadRequest().json(ErrorResponse {
            success: false,
            message: "Validasi input gagal".to_string(),
            errors: Some(error_map),
        });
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
            } else if message.contains("Invalid role") || message.contains("Invalid email") {
                StatusCode::BAD_REQUEST
            } else {
                StatusCode::INTERNAL_SERVER_ERROR
            };

            let mut error_map = std::collections::HashMap::new();

            if message.contains("already registered") {
                error_map.insert("email".to_string(), vec!["Email sudah terdaftar".to_string()]);
            }

            HttpResponse::build(status).json(ErrorResponse {
                success: false,
                message: if message.contains("already registered") {
                    "Registrasi gagal".to_string()
                } else {
                    message.clone()
                },
                errors: if error_map.is_empty() { None } else { Some(error_map) },
            })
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
        let mut error_map = std::collections::HashMap::new();

        for (field, field_errors) in errors.errors() {
            let messages: Vec<String> = match field_errors {
                validator::ValidationErrorsKind::Field(errors) => {
                    errors.iter().map(|e| {
                        if let Some(msg) = &e.message {
                            msg.to_string()
                        } else {
                            "Validasi gagal".to_string()
                        }
                    }).collect()
                }
                _ => vec!["Validasi gagal".to_string()],
            };

            error_map.insert(field.to_string(), messages);
        }

        return HttpResponse::BadRequest().json(ErrorResponse {
            success: false,
            message: "Validasi input gagal".to_string(),
            errors: Some(error_map),
        });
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

            HttpResponse::build(status).json(ErrorResponse {
                success: false,
                message: if message.contains("Invalid email or password") {
                    "Email atau password salah".to_string()
                } else {
                    "Login gagal. Silakan coba lagi.".to_string()
                },
                errors: None,
            })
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
