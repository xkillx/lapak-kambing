// Centralized error handling
// Custom error types and consistent error responses

use actix_web::{error::ResponseError, http::StatusCode, HttpResponse};
use serde::Serialize;
use std::fmt;
use validator::ValidationErrors;

#[derive(Debug)]
pub enum AppError {
    // Validation errors
    ValidationError(ValidationErrors),
    ValidationErrorField(String, String),

    // Authentication/Authorization errors
    Unauthorized(String),
    Forbidden(String),
    InvalidToken(String),
    TokenExpired,

    // Database errors
    DatabaseError(String),
    NotFound(String),
    Conflict(String),
    ServiceUnavailable(String),

    // File upload errors
    FileTooLarge,
    InvalidFileType,
    DiskFull,

    // Rate limiting
    RateLimitExceeded,

    // Generic internal error
    InternalError(String),
}

#[derive(Serialize)]
pub struct ErrorResponse {
    pub success: bool,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub errors: Option<ErrorsMap>,
}

pub type ErrorsMap = std::collections::HashMap<String, Vec<String>>;

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            AppError::ValidationError(errors) => write!(f, "Validation failed: {}", errors),
            AppError::ValidationErrorField(field, msg) => {
                write!(f, "Validation failed for field '{}': {}", field, msg)
            }
            AppError::Unauthorized(msg) => write!(f, "Unauthorized: {}", msg),
            AppError::Forbidden(msg) => write!(f, "Forbidden: {}", msg),
            AppError::InvalidToken(msg) => write!(f, "Invalid token: {}", msg),
            AppError::TokenExpired => write!(f, "Token expired"),
            AppError::DatabaseError(msg) => write!(f, "Database error: {}", msg),
            AppError::NotFound(msg) => write!(f, "Not found: {}", msg),
            AppError::Conflict(msg) => write!(f, "Conflict: {}", msg),
            AppError::ServiceUnavailable(msg) => write!(f, "Service unavailable: {}", msg),
            AppError::FileTooLarge => write!(f, "File too large"),
            AppError::InvalidFileType => write!(f, "Invalid file type"),
            AppError::DiskFull => write!(f, "Disk full"),
            AppError::RateLimitExceeded => write!(f, "Rate limit exceeded"),
            AppError::InternalError(msg) => write!(f, "Internal error: {}", msg),
        }
    }
}

impl ResponseError for AppError {
    fn error_response(&self) -> HttpResponse {
        let (status, message, errors) = match self {
            // Validation errors - 400
            AppError::ValidationError(errors) => {
                let errors_map = convert_validation_errors(errors);
                (
                    StatusCode::BAD_REQUEST,
                    "Validasi input gagal. Mohon periksa kembali data Anda.".to_string(),
                    Some(errors_map),
                )
            }
            AppError::ValidationErrorField(field, msg) => {
                let mut errors_map = ErrorsMap::new();
                errors_map.insert(field.clone(), vec![msg.clone()]);
                (
                    StatusCode::BAD_REQUEST,
                    format!("Validasi gagal untuk field '{}'", field),
                    Some(errors_map),
                )
            }

            // Unauthorized - 401
            AppError::Unauthorized(msg) => (
                StatusCode::UNAUTHORIZED,
                msg.clone(),
                None,
            ),
            AppError::InvalidToken(msg) => (
                StatusCode::UNAUTHORIZED,
                msg.clone(),
                None,
            ),
            AppError::TokenExpired => (
                StatusCode::UNAUTHORIZED,
                "Token telah kedaluwarsa. Silakan login kembali.".to_string(),
                None,
            ),

            // Forbidden - 403
            AppError::Forbidden(msg) => (
                StatusCode::FORBIDDEN,
                msg.clone(),
                None,
            ),

            // Not found - 404
            AppError::NotFound(msg) => (
                StatusCode::NOT_FOUND,
                msg.clone(),
                None,
            ),

            // Conflict - 409
            AppError::Conflict(msg) => (
                StatusCode::CONFLICT,
                msg.clone(),
                None,
            ),

            // File too large - 413
            AppError::FileTooLarge => (
                StatusCode::PAYLOAD_TOO_LARGE,
                "Ukuran file terlalu besar. Maksimal 5MB.".to_string(),
                None,
            ),

            // Rate limit - 429
            AppError::RateLimitExceeded => (
                StatusCode::TOO_MANY_REQUESTS,
                "Terlalu banyak permintaan. Silakan coba lagi dalam beberapa saat.".to_string(),
                None,
            ),

            // Service unavailable - 503
            AppError::ServiceUnavailable(msg) => (
                StatusCode::SERVICE_UNAVAILABLE,
                msg.clone(),
                None,
            ),

            // Disk full - 507
            AppError::DiskFull => (
                StatusCode::INSUFFICIENT_STORAGE,
                "Penyimpanan penuh. Silakan hubungi admin.".to_string(),
                None,
            ),

            // Database errors - 500
            AppError::DatabaseError(_) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Terjadi kesalahan pada database. Silakan coba lagi nanti.".to_string(),
                None,
            ),

            // Invalid file type - 400
            AppError::InvalidFileType => (
                StatusCode::BAD_REQUEST,
                "Format file tidak valid. Hanya jpg, png, dan webp yang diperbolehkan.".to_string(),
                None,
            ),

            // Generic internal error - 500
            AppError::InternalError(_) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Terjadi kesalahan pada server. Silakan coba lagi nanti.".to_string(),
                None,
            ),
        };

        HttpResponse::build(status).json(ErrorResponse {
            success: false,
            message,
            errors,
        })
    }
}

// Convert validator::ValidationErrors to our ErrorsMap format
fn convert_validation_errors(errors: &ValidationErrors) -> ErrorsMap {
    let mut errors_map = ErrorsMap::new();

    for (field, field_errors) in errors.errors() {
        let messages: Vec<String> = match field_errors {
            validator::ValidationErrorsKind::Field(errors) => {
                errors.iter().map(|e| {
                    if let Some(msg) = &e.message {
                        msg.to_string()
                    } else {
                        format!("Validasi gagal untuk field '{}'", field)
                    }
                }).collect()
            }
            _ => vec![format!("Validasi gagal untuk field '{}'", field)],
        };

        errors_map.insert(field.to_string(), messages);
    }

    errors_map
}

// Helper functions to create common errors
pub fn validation_error_field(field: &str, message: &str) -> AppError {
    AppError::ValidationErrorField(field.to_string(), message.to_string())
}

pub fn not_found(resource: &str) -> AppError {
    AppError::NotFound(format!("{} tidak ditemukan", resource))
}

pub fn conflict(resource: &str) -> AppError {
    AppError::Conflict(format!("{} sudah ada", resource))
}

pub fn unauthorized(msg: &str) -> AppError {
    AppError::Unauthorized(msg.to_string())
}

pub fn forbidden(msg: &str) -> AppError {
    AppError::Forbidden(msg.to_string())
}

// Convert from sqlx::Error to AppError
impl From<sqlx::Error> for AppError {
    fn from(err: sqlx::Error) -> Self {
        match err {
            sqlx::Error::RowNotFound => AppError::NotFound("Data tidak ditemukan".to_string()),
            sqlx::Error::Database(db_err) => {
                if let Some(code) = db_err.code() {
                    match code.as_ref() {
                        "23505" => AppError::Conflict("Data sudah ada".to_string()), // Unique violation
                        "23503" => AppError::Conflict("Data terkait masih ada".to_string()), // Foreign key violation
                        _ => AppError::DatabaseError("Database error".to_string()),
                    }
                } else {
                    AppError::DatabaseError("Database error".to_string())
                }
            }
            sqlx::Error::PoolTimedOut => {
                AppError::ServiceUnavailable("Koneksi database timeout".to_string())
            }
            _ => AppError::DatabaseError("Database error".to_string()),
        }
    }
}

// Convert from anyhow::Error to AppError
impl From<anyhow::Error> for AppError {
    fn from(err: anyhow::Error) -> Self {
        AppError::InternalError(err.to_string())
    }
}

// Convert from std::io::Error to AppError
impl From<std::io::Error> for AppError {
    fn from(err: std::io::Error) -> Self {
        match err.kind() {
            std::io::ErrorKind::PermissionDenied => {
                AppError::InternalError("Permission denied".to_string())
            }
            std::io::ErrorKind::StorageFull => AppError::DiskFull,
            _ => AppError::InternalError("IO error".to_string()),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_error_response_format() {
        let error = AppError::NotFound("Product".to_string());
        let response = error.error_response();

        assert_eq!(response.status(), StatusCode::NOT_FOUND);
    }

    #[test]
    fn test_validation_error_field() {
        let error = validation_error_field("email", "Invalid email format");
        let response = error.error_response();

        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    }
}
