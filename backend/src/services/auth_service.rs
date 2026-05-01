// Authentication service
// Handles registration, login, and JWT token management

use anyhow::{anyhow, Result};
use bcrypt::{hash, verify, DEFAULT_COST};
use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use sqlx::PgPool;
use uuid::Uuid;
use validator::Validate;

use crate::models::User;
use crate::config::AppConfig;

// Custom validator for role field
fn validate_role(role: &str) -> Result<(), validator::ValidationError> {
    if role == "buyer" || role == "seller" {
        Ok(())
    } else {
        Err(validator::ValidationError::new("invalid_role"))
    }
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: String, // user_id
    pub email: String,
    pub role: String,
    pub exp: i64,
    pub iat: i64,
}

#[derive(Debug, Serialize, Deserialize, Validate)]
pub struct RegisterRequest {
    #[validate(email(message = "Invalid email format"))]
    pub email: String,
    #[validate(length(min = 8, message = "Password must be at least 8 characters"))]
    pub password: String,
    #[validate(custom = "validate_role")]
    pub role: String, // "buyer" or "seller"
    pub name: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Validate)]
pub struct LoginRequest {
    #[validate(email(message = "Invalid email format"))]
    pub email: String,
    #[validate(length(min = 1, message = "Password is required"))]
    pub password: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AuthResponse {
    pub token: String,
    pub user: UserResponse,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UserResponse {
    pub id: Uuid,
    pub email: String,
    pub role: String,
    pub name: Option<String>,
}

pub struct AuthService {
    pool: PgPool,
    config: AppConfig,
}

impl AuthService {
    pub fn new(pool: PgPool, config: AppConfig) -> Self {
        Self { pool, config }
    }

    // Register a new user
    pub async fn register(&self, req: RegisterRequest) -> Result<AuthResponse> {
        // Validation is done at handler level using validator trait
        // Check if user already exists
        let existing_user = sqlx::query_scalar::<_, Uuid>(
            "SELECT id FROM users WHERE email = $1"
        )
        .bind(&req.email)
        .fetch_optional(&self.pool)
        .await?;

        if existing_user.is_some() {
            return Err(anyhow!("Email already registered"));
        }

        // Hash password
        let password_hash = hash(&req.password, DEFAULT_COST)?;

        // Insert new user
        let user_id = sqlx::query_scalar::<_, Uuid>(
            r#"
            INSERT INTO users (email, password_hash, role, name)
            VALUES ($1, $2, $3, $4)
            RETURNING id
            "#
        )
        .bind(&req.email)
        .bind(&password_hash)
        .bind(&req.role)
        .bind(&req.name)
        .fetch_one(&self.pool)
        .await?;

        // Fetch the created user
        let user = sqlx::query_as::<_, User>(
            "SELECT id, email, role, name, phone, created_at, updated_at FROM users WHERE id = $1"
        )
        .bind(user_id)
        .fetch_one(&self.pool)
        .await?;

        // Generate JWT token
        let token = self.create_token(&user)?;

        Ok(AuthResponse {
            token,
            user: UserResponse {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.name,
            },
        })
    }

    // Login user
    pub async fn login(&self, req: LoginRequest) -> Result<AuthResponse> {
        // Find user by email
        let user = sqlx::query_as::<_, User>(
            "SELECT id, email, role, name, phone, created_at, updated_at FROM users WHERE email = $1"
        )
        .bind(&req.email)
        .fetch_optional(&self.pool)
        .await?;

        let user = user.ok_or_else(|| anyhow!("Invalid email or password"))?;

        // Get password hash
        let password_hash: String = sqlx::query_scalar(
            "SELECT password_hash FROM users WHERE id = $1"
        )
        .bind(user.id)
        .fetch_one(&self.pool)
        .await?;

        // Verify password
        if !verify(&req.password, &password_hash)? {
            return Err(anyhow!("Invalid email or password"));
        }

        // Generate JWT token
        let token = self.create_token(&user)?;

        Ok(AuthResponse {
            token,
            user: UserResponse {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.name,
            },
        })
    }

    // Get user by ID
    pub async fn get_user_by_id(&self, user_id: Uuid) -> Result<User> {
        let user = sqlx::query_as::<_, User>(
            "SELECT id, email, role, name, phone, created_at, updated_at FROM users WHERE id = $1"
        )
        .bind(user_id)
        .fetch_optional(&self.pool)
        .await?;

        user.ok_or_else(|| anyhow!("User not found"))
    }

    // Create JWT token
    fn create_token(&self, user: &User) -> Result<String> {
        let now = Utc::now();
        let expiration = now + Duration::hours(self.config.jwt_expiration_hours);

        let claims = Claims {
            sub: user.id.to_string(),
            email: user.email.clone(),
            role: user.role.clone(),
            exp: expiration.timestamp(),
            iat: now.timestamp(),
        };

        let token = encode(
            &Header::default(),
            &claims,
            &EncodingKey::from_secret(self.config.jwt_secret.as_bytes()),
        )?;

        Ok(token)
    }

    // Verify JWT token
    pub fn verify_token(&self, token: &str) -> Result<Claims> {
        let token_data = decode::<Claims>(
            token,
            &DecodingKey::from_secret(self.config.jwt_secret.as_bytes()),
            &Validation::default(),
        )?;

        Ok(token_data.claims)
    }
}
