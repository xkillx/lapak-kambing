use actix_web::{web, App, HttpServer, middleware::Logger};
use actix_files::Files;
use std::env;

mod config;
mod models;
mod handlers;
mod db;
mod middleware;
mod services;

use handlers::{health_check, register, login, me, create_product, get_product, get_products, update_product, delete_product, get_seller_products, upload_file, get_filter_options};
use config::AppConfig;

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
            // Logger middleware
            .wrap(Logger::default())
            // Health check
            .route("/health", web::get().to(health_check))
            // Auth routes
            .route("/auth/register", web::post().to(register))
            .route("/auth/login", web::post().to(login))
            .route("/auth/me", web::get().to(me))
            // Filter options
            .route("/options", web::get().to(get_filter_options))
            // Product routes (public)
            .route("/products", web::get().to(get_products))
            .route("/products/{id}", web::get().to(get_product))
            // Product routes (seller only, protected by FromRequest)
            .route("/products", web::post().to(create_product))
            .route("/products/{id}", web::put().to(update_product))
            .route("/products/{id}", web::delete().to(delete_product))
            // Seller routes
            .route("/seller/products", web::get().to(get_seller_products))
            // Upload route
            .route("/upload", web::post().to(upload_file))
            // Static file serving
            .service(Files::new("/uploads", "uploads").show_files_listing())
    })
    .bind(&bind_address)?
    .run()
    .await
}
