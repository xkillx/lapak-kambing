use actix_web::{web, App, HttpServer, middleware::Logger};
use actix_cors::Cors;
use actix_files::Files;
use std::env;

mod config;
mod models;
mod handlers;
mod db;
mod middleware;
mod services;
mod validators;
mod errors;

use handlers::{health_check, register, login, me, create_product, get_product, get_products, update_product, delete_product, get_seller_products, upload_file, get_filter_options};
use config::AppConfig;
use middleware::{RateLimitMiddleware, RateLimitConfig};

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    dotenv::dotenv().ok();
    env_logger::init();

    let config = AppConfig::from_env()
        .expect("Failed to load configuration");

    let host = env::var("BACKEND_HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
    let port = env::var("BACKEND_PORT").unwrap_or_else(|_| "8000".to_string());
    let bind_address = format!("{}:{}", host, port);

    println!("🚀 Server starting at http://{}", bind_address);
    println!("📦 Database: {}", config.database_url);

    // Create database connection pool
    let pool = db::create_pool(&config.database_url)
        .await
        .expect("Failed to create database pool");

    // Run migrations (optional - can be run manually)
    println!("💡 Tip: Run migrations manually with: psql -f migrations/001_create_users_table.sql");

    HttpServer::new(move || {
        App::new()
            // App data
            .app_data(web::Data::new(pool.clone()))
            .app_data(web::Data::new(config.clone()))
            .app_data(web::Data::new(config.jwt_secret.clone()))
            // CORS middleware
            .wrap(
                Cors::permissive()
                    .allow_any_origin()
                    .allow_any_method()
                    .allow_any_header()
                    .expose_any_header()
            )
            // Logger middleware
            .wrap(Logger::default())
            // Health check
            .route("/health", web::get().to(health_check))
            // Auth routes (with rate limiting)
            .service(
                web::scope("/auth")
                    .wrap(RateLimitMiddleware::new(RateLimitConfig::auth()))
                    .route("/register", web::post().to(register))
                    .route("/login", web::post().to(login))
                    .route("/me", web::get().to(me))
            )
            // Filter options (public)
            .route("/options", web::get().to(get_filter_options))
            // Product routes (public with rate limiting)
            .service(
                web::scope("/products")
                    .wrap(RateLimitMiddleware::new(RateLimitConfig::search()))
                    .route("", web::get().to(get_products))
                    .route("/{id}", web::get().to(get_product))
            )
            // Product routes (seller only, protected by FromRequest)
            .service(
                web::scope("/products")
                    .route("", web::post().to(create_product))
                    .route("/{id}", web::put().to(update_product))
                    .route("/{id}", web::delete().to(delete_product))
            )
            // Seller routes
            .route("/seller/products", web::get().to(get_seller_products))
            // Upload route (with rate limiting)
            .service(
                web::scope("/upload")
                    .wrap(RateLimitMiddleware::new(RateLimitConfig::upload()))
                    .route("", web::post().to(upload_file))
            )
            // Static file serving
            .service(Files::new("/uploads", "uploads").show_files_listing())
    })
    .bind(&bind_address)?
    .run()
    .await
}
