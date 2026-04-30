// Product HTTP handlers
use actix_web::{web, HttpResponse, Responder};
use actix_multipart::Multipart;
use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use std::io::Write;
use std::path::Path;

use crate::services::product_service::{ProductService, CreateProductRequest, UpdateProductRequest, ProductFilters};
use crate::middleware::AuthenticatedUser;
use crate::models::Product;

#[derive(Debug, Deserialize)]
pub struct CreateProductDto {
    pub animal_type: String,
    pub name: String,
    pub price: f64,
    pub weight_kg: f64,
    pub age_years: f64,
    pub gender: String,
    pub vaccine_status: Option<String>,
    pub description: Option<String>,
    pub location: String,
    pub image_url: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateProductDto {
    pub animal_type: Option<String>,
    pub name: Option<String>,
    pub price: Option<f64>,
    pub weight_kg: Option<f64>,
    pub age_years: Option<f64>,
    pub gender: Option<String>,
    pub vaccine_status: Option<String>,
    pub description: Option<String>,
    pub location: Option<String>,
    pub image_url: Option<String>,
    pub available: Option<bool>,
}

#[derive(Debug, Serialize)]
pub struct ProductResponse {
    pub id: Uuid,
    pub seller_id: Uuid,
    pub animal_type: String,
    pub name: String,
    pub price: f64,
    pub weight_kg: f64,
    pub age_years: f64,
    pub gender: String,
    pub vaccine_status: Option<String>,
    pub description: Option<String>,
    pub location: String,
    pub image_url: Option<String>,
    pub available: bool,
    pub created_at: chrono::DateTime<chrono::Utc>,
    pub updated_at: chrono::DateTime<chrono::Utc>,
}

#[derive(Debug, Serialize)]
pub struct ProductDetailResponse {
    #[serde(flatten)]
    pub product: ProductResponse,
    pub seller_name: Option<String>,
    pub seller_phone: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct ProductListResponse {
    pub id: Uuid,
    pub animal_type: String,
    pub name: String,
    pub price: f64,
    pub location: String,
    pub image_url: Option<String>,
    pub seller_name: Option<String>,
    pub created_at: chrono::DateTime<chrono::Utc>,
}

#[derive(Debug, Serialize)]
pub struct FilterOptionsResponse {
    pub types: Vec<&'static str>,
    pub genders: Vec<&'static str>,
    pub locations: Vec<&'static str>,
}

#[derive(Debug, Serialize)]
pub struct ErrorResponse {
    pub success: bool,
    pub message: String,
    pub errors: Option<Vec<String>>,
}

fn product_to_response(product: Product) -> ProductResponse {
    ProductResponse {
        id: product.id,
        seller_id: product.seller_id,
        animal_type: product.animal_type,
        name: product.name,
        price: product.price,
        weight_kg: product.weight_kg,
        age_years: product.age_years,
        gender: product.gender,
        vaccine_status: product.vaccine_status,
        description: product.description,
        location: product.location,
        image_url: product.image_url,
        available: product.available,
        created_at: product.created_at,
        updated_at: product.updated_at,
    }
}

pub async fn create_product(
    pool: web::Data<sqlx::PgPool>,
    user: AuthenticatedUser,
    dto: web::Json<CreateProductDto>,
) -> impl Responder {
    if user.role != "seller" {
        return HttpResponse::Forbidden().json(ErrorResponse {
            success: false,
            message: "Only sellers can create products".to_string(),
            errors: None,
        });
    }

    let seller_id = Uuid::parse_str(&user.id).unwrap_or_else(|_| Uuid::new_v4());

    let create_req = CreateProductRequest {
        seller_id,
        animal_type: dto.animal_type.clone(),
        name: dto.name.clone(),
        price: dto.price,
        weight_kg: dto.weight_kg,
        age_years: dto.age_years,
        gender: dto.gender.clone(),
        vaccine_status: dto.vaccine_status.clone(),
        description: dto.description.clone(),
        location: dto.location.clone(),
        image_url: dto.image_url.clone(),
    };

    match ProductService::create_product(&pool, create_req).await {
        Ok(product) => {
            let response = product_to_response(product);
            HttpResponse::Created().json(response)
        }
        Err(e) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: format!("Failed to create product: {}", e),
            errors: None,
        }),
    }
}

pub async fn get_product(
    pool: web::Data<sqlx::PgPool>,
    path: web::Path<Uuid>,
) -> impl Responder {
    let product_id = path.into_inner();

    match ProductService::get_product_with_seller(&pool, product_id).await {
        Ok(Some((product, seller_name, seller_phone))) => {
            let response = ProductDetailResponse {
                product: product_to_response(product),
                seller_name,
                seller_phone,
            };
            HttpResponse::Ok().json(response)
        }
        Ok(None) => HttpResponse::NotFound().json(ErrorResponse {
            success: false,
            message: "Product not found".to_string(),
            errors: None,
        }),
        Err(e) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: format!("Database error: {}", e),
            errors: None,
        }),
    }
}

pub async fn update_product(
    pool: web::Data<sqlx::PgPool>,
    user: AuthenticatedUser,
    path: web::Path<Uuid>,
    dto: web::Json<UpdateProductDto>,
) -> impl Responder {
    if user.role != "seller" {
        return HttpResponse::Forbidden().json(ErrorResponse {
            success: false,
            message: "Only sellers can update products".to_string(),
            errors: None,
        });
    }

    let product_id = path.into_inner();
    let seller_id = Uuid::parse_str(&user.id).unwrap_or_else(|_| Uuid::new_v4());

    let update_req = UpdateProductRequest {
        animal_type: dto.animal_type.clone(),
        name: dto.name.clone(),
        price: dto.price,
        weight_kg: dto.weight_kg,
        age_years: dto.age_years,
        gender: dto.gender.clone(),
        vaccine_status: dto.vaccine_status.clone(),
        description: dto.description.clone(),
        location: dto.location.clone(),
        image_url: dto.image_url.clone(),
        available: dto.available,
    };

    match ProductService::update_product(&pool, product_id, seller_id, update_req).await {
        Ok(Some(product)) => {
            let response = product_to_response(product);
            HttpResponse::Ok().json(response)
        }
        Ok(None) => HttpResponse::NotFound().json(ErrorResponse {
            success: false,
            message: "Product not found or you don't own it".to_string(),
            errors: None,
        }),
        Err(e) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: format!("Failed to update product: {}", e),
            errors: None,
        }),
    }
}

pub async fn delete_product(
    pool: web::Data<sqlx::PgPool>,
    user: AuthenticatedUser,
    path: web::Path<Uuid>,
) -> impl Responder {
    if user.role != "seller" {
        return HttpResponse::Forbidden().json(ErrorResponse {
            success: false,
            message: "Only sellers can delete products".to_string(),
            errors: None,
        });
    }

    let product_id = path.into_inner();
    let seller_id = Uuid::parse_str(&user.id).unwrap_or_else(|_| Uuid::new_v4());

    match ProductService::delete_product(&pool, product_id, seller_id).await {
        Ok(true) => HttpResponse::Ok().json(serde_json::json!({
            "success": true,
            "message": "Product deleted successfully"
        })),
        Ok(false) => HttpResponse::NotFound().json(ErrorResponse {
            success: false,
            message: "Product not found or you don't own it".to_string(),
            errors: None,
        }),
        Err(e) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: format!("Failed to delete product: {}", e),
            errors: None,
        }),
    }
}

pub async fn get_seller_products(
    pool: web::Data<sqlx::PgPool>,
    user: AuthenticatedUser,
    query: web::Query<SellerProductsQuery>,
) -> impl Responder {
    if user.role != "seller" {
        return HttpResponse::Forbidden().json(ErrorResponse {
            success: false,
            message: "Only sellers can view their products".to_string(),
            errors: None,
        });
    }

    let seller_id = Uuid::parse_str(&user.id).unwrap_or_else(|_| Uuid::new_v4());
    let limit = query.limit.unwrap_or(10);
    let offset = query.offset.unwrap_or(0);

    match ProductService::get_seller_products(&pool, seller_id, limit, offset).await {
        Ok(products) => {
            let response: Vec<ProductResponse> = products
                .into_iter()
                .map(product_to_response)
                .collect();
            HttpResponse::Ok().json(response)
        }
        Err(e) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: format!("Failed to fetch products: {}", e),
            errors: None,
        }),
    }
}

#[derive(Debug, Deserialize)]
pub struct SellerProductsQuery {
    pub limit: Option<i64>,
    pub offset: Option<i64>,
}

pub async fn upload_file(
    user: AuthenticatedUser,
    mut payload: Multipart,
) -> impl Responder {
    if user.role != "seller" {
        return HttpResponse::Forbidden().json(ErrorResponse {
            success: false,
            message: "Only sellers can upload files".to_string(),
            errors: None,
        });
    }

    let upload_dir = "uploads/products/";
    std::fs::create_dir_all(upload_dir).unwrap();

    while let Some(mut field) = payload.next().await {
        let mut field = match field {
            Ok(f) => f,
            Err(_) => continue,
        };

        let content_type = field.content_type().map(|ct| ct.to_string()).unwrap_or_default();
        let valid_types = vec!["image/jpeg", "image/png", "image/webp"];

        if !valid_types.contains(&content_type.as_str()) {
            return HttpResponse::BadRequest().json(ErrorResponse {
                success: false,
                message: "Invalid file type. Only jpg, png, webp allowed".to_string(),
                errors: None,
            });
        }

        let filename = field.content_disposition()
            .get_filename()
            .unwrap_or("upload")
            .to_string();
        let ext = Path::new(&filename)
            .extension()
            .and_then(|s| s.to_str())
            .unwrap_or("jpg");

        let timestamp = chrono::Utc::now().timestamp();
        let random: String = (0..8)
            .map(|_| {
                let chars = b"abcdefghijklmnopqrstuvwxyz0123456789";
                chars[rand::random::<usize>() % chars.len()] as char
            })
            .collect();
        let unique_filename = format!("{}_{}.{}", timestamp, random, ext);
        let filepath = format!("{}{}", upload_dir, unique_filename);

        let mut file = match std::fs::File::create(&filepath) {
            Ok(f) => f,
            Err(e) => {
                return HttpResponse::InternalServerError().json(ErrorResponse {
                    success: false,
                    message: format!("Failed to create file: {}", e),
                    errors: None,
                })
            }
        };

        let mut size = 0u64;
        const MAX_SIZE: u64 = 5 * 1024 * 1024; // 5MB

        while let Some(chunk) = field.next().await {
            let chunk = match chunk {
                Ok(c) => c,
                Err(_) => continue,
            };

            size += chunk.len() as u64;
            if size > MAX_SIZE {
                return HttpResponse::BadRequest().json(ErrorResponse {
                    success: false,
                    message: "File too large. Max size is 5MB".to_string(),
                    errors: None,
                });
            }

            if file.write_all(&chunk).is_err() {
                return HttpResponse::InternalServerError().json(ErrorResponse {
                    success: false,
                    message: "Failed to write file".to_string(),
                    errors: None,
                });
            }
        }

        let url = format!("/uploads/products/{}", unique_filename);
        return HttpResponse::Ok().json(serde_json::json!({
            "success": true,
            "url": url
        }));
    }

    HttpResponse::BadRequest().json(ErrorResponse {
        success: false,
        message: "No file found".to_string(),
        errors: None,
    })
}

pub async fn get_products(
    pool: web::Data<sqlx::PgPool>,
    query: web::Query<ProductsQuery>,
) -> impl Responder {
    let filters = ProductFilters {
        animal_type: query.r#type.clone(),
        min_price: query.min_price,
        max_price: query.max_price,
        location: query.location.clone(),
        search: query.search.clone(),
        limit: query.limit.unwrap_or(12),
        offset: query.offset.unwrap_or(0),
    };

    match ProductService::get_products_with_filters(&pool, filters).await {
        Ok(products) => {
            let response: Vec<ProductListResponse> = products
                .into_iter()
                .map(|(product, seller_name)| ProductListResponse {
                    id: product.id,
                    animal_type: product.animal_type,
                    name: product.name,
                    price: product.price,
                    location: product.location,
                    image_url: product.image_url,
                    seller_name,
                    created_at: product.created_at,
                })
                .collect();
            HttpResponse::Ok().json(response)
        }
        Err(e) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: format!("Failed to fetch products: {}", e),
            errors: None,
        }),
    }
}

#[derive(Debug, Deserialize)]
pub struct ProductsQuery {
    pub r#type: Option<String>,
    pub min_price: Option<f64>,
    pub max_price: Option<f64>,
    pub location: Option<String>,
    pub search: Option<String>,
    pub limit: Option<i64>,
    pub offset: Option<i64>,
}

pub async fn get_filter_options() -> impl Responder {
    let response = FilterOptionsResponse {
        types: vec!["kambing", "sapi", "domba"],
        genders: vec!["jantan", "betina"],
        locations: vec![
            "Jabodetabek",
            "Bandung",
            "Surabaya",
            "Semarang",
            "Yogyakarta",
            "Medan",
            "Palembang",
            "Makassar",
            "Denpasar",
            "Lainnya",
        ],
    };
    HttpResponse::Ok().json(response)
}
