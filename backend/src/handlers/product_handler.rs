// Product HTTP handlers
use actix_web::{web, HttpResponse, Responder};
use actix_multipart::Multipart;
use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use std::io::Write;
use std::path::Path;
use validator::Validate;

use crate::services::product_service::{ProductService, CreateProductRequest, UpdateProductRequest, ProductFilters};
use crate::middleware::AuthenticatedUser;
use crate::models::Product;
use crate::errors::ErrorResponse;

#[derive(Debug, Deserialize, Validate)]
pub struct CreateProductDto {
    #[validate(custom = "crate::validators::validate_animal_type")]
    pub animal_type: String,

    #[validate(custom = "crate::validators::validate_product_name")]
    pub name: String,

    pub breed: Option<String>,

    #[validate(custom = "crate::validators::validate_non_negative")]
    pub price: f64,

    #[validate(custom = "crate::validators::validate_positive")]
    pub weight_kg: f64,

    #[validate(custom = "crate::validators::validate_positive")]
    pub age_years: f64,

    #[validate(custom = "crate::validators::validate_gender")]
    pub gender: String,

    pub vaccine_status: Option<String>,
    pub vaccination_complete: Option<bool>,
    pub description: Option<String>,
    pub location: String,
    pub image_url: Option<String>,
}

#[derive(Debug, Deserialize, Validate)]
pub struct UpdateProductDto {
    #[validate(custom = "crate::validators::validate_animal_type")]
    pub animal_type: Option<String>,

    #[validate(custom = "crate::validators::validate_product_name")]
    pub name: Option<String>,

    pub breed: Option<String>,

    #[validate(custom = "crate::validators::validate_non_negative")]
    pub price: Option<f64>,

    #[validate(custom = "crate::validators::validate_positive")]
    pub weight_kg: Option<f64>,

    #[validate(custom = "crate::validators::validate_positive")]
    pub age_years: Option<f64>,

    #[validate(custom = "crate::validators::validate_gender")]
    pub gender: Option<String>,

    pub vaccine_status: Option<String>,
    pub vaccination_complete: Option<bool>,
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
    pub breed: Option<String>,
    pub price: f64,
    pub weight_kg: f64,
    pub age_years: f64,
    pub gender: String,
    pub vaccine_status: Option<String>,
    pub vaccination_complete: Option<bool>,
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
pub struct UploadResponse {
    pub success: bool,
    pub url: Option<String>,
    pub message: Option<String>,
}

fn product_to_response(product: Product) -> ProductResponse {
    ProductResponse {
        id: product.id,
        seller_id: product.seller_id,
        animal_type: product.animal_type,
        name: product.name,
        breed: product.breed,
        price: product.price,
        weight_kg: product.weight_kg,
        age_years: product.age_years,
        gender: product.gender,
        vaccine_status: product.vaccine_status,
        vaccination_complete: product.vaccination_complete,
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
            message: "Hanya penjual yang dapat membuat produk".to_string(),
            errors: None,
        });
    }

    // Validate request
    if let Err(errors) = dto.validate() {
        let mut error_map = std::collections::HashMap::new();

        for (field, field_errors) in errors.errors() {
            let messages: Vec<String> = match field_errors {
                validator::ValidationErrorsKind::Field(errors) => {
                    errors.iter().map(|e| {
                        if let Some(msg) = &e.message {
                            msg.to_string()
                        } else {
                            match e.code.as_ref() {
                                "must_be_positive" => "Nilai harus lebih dari 0".to_string(),
                                "must_be_non_negative" => "Nilai tidak boleh negatif".to_string(),
                                "invalid_animal_type" => "Jenis hewan tidak valid".to_string(),
                                "invalid_gender" => "Jenis kelamin tidak valid".to_string(),
                                "name_empty" => "Nama hewan tidak boleh kosong".to_string(),
                                "name_too_long" => "Nama hewan maksimal 255 karakter".to_string(),
                                _ => "Validasi gagal".to_string(),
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

    let seller_id = Uuid::parse_str(&user.id).unwrap_or_else(|_| Uuid::new_v4());

    let create_req = CreateProductRequest {
        seller_id,
        animal_type: dto.animal_type.clone(),
        name: dto.name.clone(),
        breed: dto.breed.clone(),
        price: dto.price,
        weight_kg: dto.weight_kg,
        age_years: dto.age_years,
        gender: dto.gender.clone(),
        vaccine_status: dto.vaccine_status.clone(),
        vaccination_complete: dto.vaccination_complete,
        description: dto.description.clone(),
        location: dto.location.clone(),
        image_url: dto.image_url.clone(),
    };

    match ProductService::create_product(&pool, create_req).await {
        Ok(product) => {
            let response = product_to_response(product);
            HttpResponse::Created().json(response)
        }
        Err(_) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: "Gagal membuat produk".to_string(),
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
            message: "Produk tidak ditemukan atau telah dihapus".to_string(),
            errors: None,
        }),
        Err(_) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: "Terjadi kesalahan pada server".to_string(),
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
            message: "Hanya penjual yang dapat mengupdate produk".to_string(),
            errors: None,
        });
    }

    // Validate request if any field is present
    if let Err(errors) = dto.validate() {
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

    let product_id = path.into_inner();
    let seller_id = Uuid::parse_str(&user.id).unwrap_or_else(|_| Uuid::new_v4());

    let update_req = UpdateProductRequest {
        animal_type: dto.animal_type.clone(),
        name: dto.name.clone(),
        breed: dto.breed.clone(),
        price: dto.price,
        weight_kg: dto.weight_kg,
        age_years: dto.age_years,
        gender: dto.gender.clone(),
        vaccine_status: dto.vaccine_status.clone(),
        vaccination_complete: dto.vaccination_complete,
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
            message: "Produk tidak ditemukan atau bukan milik Anda".to_string(),
            errors: None,
        }),
        Err(_) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: "Gagal mengupdate produk".to_string(),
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
            message: "Hanya penjual yang dapat menghapus produk".to_string(),
            errors: None,
        });
    }

    let product_id = path.into_inner();
    let seller_id = Uuid::parse_str(&user.id).unwrap_or_else(|_| Uuid::new_v4());

    match ProductService::delete_product(&pool, product_id, seller_id).await {
        Ok(true) => HttpResponse::Ok().json(serde_json::json!({
            "success": true,
            "message": "Produk berhasil dihapus"
        })),
        Ok(false) => HttpResponse::NotFound().json(ErrorResponse {
            success: false,
            message: "Produk tidak ditemukan atau bukan milik Anda".to_string(),
            errors: None,
        }),
        Err(_) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: "Gagal menghapus produk".to_string(),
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
            message: "Hanya penjual yang dapat melihat produk mereka".to_string(),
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
        Err(_) => HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: "Gagal mengambil daftar produk".to_string(),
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
            message: "Hanya penjual yang dapat mengupload file".to_string(),
            errors: None,
        });
    }

    let upload_dir = "uploads/products/";

    if let Err(_) = std::fs::create_dir_all(upload_dir) {
        return HttpResponse::InternalServerError().json(ErrorResponse {
            success: false,
            message: "Gagal membuat direktori upload".to_string(),
            errors: None,
        });
    }

    while let Some(field) = payload.next().await {
        let mut field = match field {
            Ok(f) => f,
            Err(_) => continue,
        };

        let content_type = field.content_type().map(|ct| ct.to_string()).unwrap_or_default();
        let valid_types = vec!["image/jpeg", "image/png", "image/webp"];

        if !valid_types.contains(&content_type.as_str()) {
            return HttpResponse::BadRequest().json(UploadResponse {
                success: false,
                url: None,
                message: Some("Format file tidak valid. Hanya jpg, png, dan webp yang diperbolehkan.".to_string()),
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
            Err(_) => {
                return HttpResponse::InternalServerError().json(UploadResponse {
                    success: false,
                    url: None,
                    message: Some("Gagal membuat file".to_string()),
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
                // Clean up file if too large
                let _ = std::fs::remove_file(&filepath);
                return HttpResponse::PayloadTooLarge().json(UploadResponse {
                    success: false,
                    url: None,
                    message: Some("Ukuran file terlalu besar. Maksimal 5MB.".to_string()),
                });
            }

            if file.write_all(&chunk).is_err() {
                return HttpResponse::InternalServerError().json(UploadResponse {
                    success: false,
                    url: None,
                    message: Some("Gagal menulis file".to_string()),
                });
            }
        }

        let url = format!("/uploads/products/{}", unique_filename);
        return HttpResponse::Ok().json(UploadResponse {
            success: true,
            url: Some(url),
            message: None,
        });
    }

    HttpResponse::BadRequest().json(UploadResponse {
        success: false,
        url: None,
        message: Some("Tidak ada file yang ditemukan".to_string()),
    })
}

pub async fn get_products(
    pool: web::Data<sqlx::PgPool>,
    query: web::Query<ProductsQuery>,
) -> impl Responder {
    // Validate price range
    if let (Some(min), Some(max)) = (query.min_price, query.max_price) {
        if min > max {
            return HttpResponse::BadRequest().json(ErrorResponse {
                success: false,
                message: "Harga minimum tidak boleh lebih besar dari harga maksimum".to_string(),
                errors: None,
            });
        }
    }

    let filters = ProductFilters {
        animal_type: query.r#type.clone(),
        min_price: query.min_price,
        max_price: query.max_price,
        location: query.location.clone(),
        search: query.search.clone(),
        limit: query.limit.unwrap_or(12).min(100), // Max 100 per page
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
        Err(e) => {
            eprintln!("Error fetching products: {:?}", e);
            HttpResponse::InternalServerError().json(ErrorResponse {
                success: false,
                message: format!("Gagal mengambil daftar produk: {}", e),
                errors: None,
            })
        }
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
