// Domain models
// User, Product, etc.

use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Serialize, Deserialize, Clone, sqlx::FromRow)]
pub struct User {
    pub id: Uuid,
    pub email: String,
    pub role: String, // "buyer" or "seller"
    pub name: Option<String>,
    pub phone: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Product {
    pub id: Uuid,
    pub seller_id: Uuid,
    pub animal_type: String, // "kambing", "sapi", "domba"
    pub name: String,
    pub breed: Option<String>,
    pub price: f64,
    pub weight_kg: f64,
    pub age_years: f64,
    pub gender: String, // "jantan", "betina"
    pub vaccine_status: Option<String>,
    pub vaccination_complete: Option<bool>,
    pub description: Option<String>,
    pub location: String,
    pub image_url: Option<String>,
    pub available: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}
