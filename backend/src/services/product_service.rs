// Product service - business logic for product operations
use sqlx::{PgPool, Row};
use uuid::Uuid;
use crate::models::Product;

#[derive(Debug)]
pub struct CreateProductRequest {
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
}

#[derive(Debug)]
pub struct UpdateProductRequest {
    pub animal_type: Option<String>,
    pub name: Option<String>,
    pub breed: Option<String>,
    pub price: Option<f64>,
    pub weight_kg: Option<f64>,
    pub age_years: Option<f64>,
    pub gender: Option<String>,
    pub vaccine_status: Option<String>,
    pub vaccination_complete: Option<bool>,
    pub description: Option<String>,
    pub location: Option<String>,
    pub image_url: Option<String>,
    pub available: Option<bool>,
}

#[derive(Debug)]
pub struct ProductFilters {
    pub animal_type: Option<String>,
    pub min_price: Option<f64>,
    pub max_price: Option<f64>,
    pub location: Option<String>,
    pub search: Option<String>,
    pub limit: i64,
    pub offset: i64,
}

fn row_to_product(row: &sqlx::postgres::PgRow) -> Result<Product, sqlx::Error> {
    Ok(Product {
        id: row.try_get("id")?,
        seller_id: row.try_get("seller_id")?,
        animal_type: row.try_get("type")?,
        name: row.try_get("name")?,
        breed: row.try_get("breed")?,
        price: row.try_get("price")?,
        weight_kg: row.try_get("weight_kg")?,
        age_years: row.try_get("age_years")?,
        gender: row.try_get("gender")?,
        vaccine_status: row.try_get("vaccine_status")?,
        vaccination_complete: row.try_get("vaccination_complete")?,
        description: row.try_get("description")?,
        location: row.try_get("location")?,
        image_url: row.try_get("image_url")?,
        available: row.try_get("available")?,
        created_at: row.try_get("created_at")?,
        updated_at: row.try_get("updated_at")?,
    })
}

pub struct ProductService;

impl ProductService {
    pub async fn create_product(
        pool: &PgPool,
        req: CreateProductRequest,
    ) -> Result<Product, sqlx::Error> {
        let row = sqlx::query(
            r#"
            INSERT INTO products (
                seller_id, type, name, breed, price, weight_kg, age_years,
                gender, vaccine_status, vaccination_complete, description, location, image_url
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING *
            "#
        )
        .bind(req.seller_id)
        .bind(&req.animal_type)
        .bind(&req.name)
        .bind(&req.breed)
        .bind(req.price)
        .bind(req.weight_kg)
        .bind(req.age_years)
        .bind(&req.gender)
        .bind(&req.vaccine_status)
        .bind(req.vaccination_complete)
        .bind(&req.description)
        .bind(&req.location)
        .bind(&req.image_url)
        .fetch_one(pool)
        .await?;

        row_to_product(&row)
    }

    pub async fn get_product_by_id(
        pool: &PgPool,
        product_id: Uuid,
    ) -> Result<Option<Product>, sqlx::Error> {
        let row = sqlx::query(
            r#"SELECT * FROM products WHERE id = $1"#
        )
        .bind(product_id)
        .fetch_optional(pool)
        .await?;

        match row {
            Some(r) => Ok(Some(row_to_product(&r)?)),
            None => Ok(None),
        }
    }

    pub async fn get_product_with_seller(
        pool: &PgPool,
        product_id: Uuid,
    ) -> Result<Option<(Product, Option<String>, Option<String>)>, sqlx::Error> {
        let row = sqlx::query(
            r#"
            SELECT
                p.id, p.seller_id, p.type as animal_type, p.name, p.breed, p.price,
                p.weight_kg, p.age_years, p.gender, p.vaccine_status, p.vaccination_complete,
                p.description, p.location, p.image_url, p.available,
                p.created_at, p.updated_at,
                u.name as seller_name,
                u.phone as seller_phone
            FROM products p
            LEFT JOIN users u ON p.seller_id = u.id
            WHERE p.id = $1
            "#
        )
        .bind(product_id)
        .fetch_optional(pool)
        .await?;

        match row {
            Some(r) => {
                let product = Product {
                    id: r.try_get("id")?,
                    seller_id: r.try_get("seller_id")?,
                    animal_type: r.try_get("animal_type")?,
                    name: r.try_get("name")?,
                    breed: r.try_get("breed")?,
                    price: r.try_get("price")?,
                    weight_kg: r.try_get("weight_kg")?,
                    age_years: r.try_get("age_years")?,
                    gender: r.try_get("gender")?,
                    vaccine_status: r.try_get("vaccine_status")?,
                    vaccination_complete: r.try_get("vaccination_complete")?,
                    description: r.try_get("description")?,
                    location: r.try_get("location")?,
                    image_url: r.try_get("image_url")?,
                    available: r.try_get("available")?,
                    created_at: r.try_get("created_at")?,
                    updated_at: r.try_get("updated_at")?,
                };
                let seller_name: Option<String> = r.try_get("seller_name")?;
                let seller_phone: Option<String> = r.try_get("seller_phone")?;
                Ok(Some((product, seller_name, seller_phone)))
            }
            None => Ok(None),
        }
    }

    pub async fn update_product(
        pool: &PgPool,
        product_id: Uuid,
        seller_id: Uuid,
        req: UpdateProductRequest,
    ) -> Result<Option<Product>, sqlx::Error> {
        let mut query = String::from("UPDATE products SET ");
        let mut updates = Vec::new();
        let mut index = 2;

        if req.animal_type.is_some() {
            updates.push(format!("type = ${}", index));
            index += 1;
        }
        if req.name.is_some() {
            updates.push(format!("name = ${}", index));
            index += 1;
        }
        if req.breed.is_some() {
            updates.push(format!("breed = ${}", index));
            index += 1;
        }
        if req.price.is_some() {
            updates.push(format!("price = ${}", index));
            index += 1;
        }
        if req.weight_kg.is_some() {
            updates.push(format!("weight_kg = ${}", index));
            index += 1;
        }
        if req.age_years.is_some() {
            updates.push(format!("age_years = ${}", index));
            index += 1;
        }
        if req.gender.is_some() {
            updates.push(format!("gender = ${}", index));
            index += 1;
        }
        if req.vaccine_status.is_some() {
            updates.push(format!("vaccine_status = ${}", index));
            index += 1;
        }
        if req.vaccination_complete.is_some() {
            updates.push(format!("vaccination_complete = ${}", index));
            index += 1;
        }
        if req.description.is_some() {
            updates.push(format!("description = ${}", index));
            index += 1;
        }
        if req.location.is_some() {
            updates.push(format!("location = ${}", index));
            index += 1;
        }
        if req.image_url.is_some() {
            updates.push(format!("image_url = ${}", index));
            index += 1;
        }
        if req.available.is_some() {
            updates.push(format!("available = ${}", index));
            index += 1;
        }

        if updates.is_empty() {
            return Self::get_product_by_id(pool, product_id).await;
        }

        query.push_str(&updates.join(", "));
        query.push_str(&format!(" WHERE id = ${} AND seller_id = ${} RETURNING *", index, index + 1));

        let mut query_builder = sqlx::query(&query);

        if let Some(v) = req.animal_type {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.name {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.breed {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.price {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.weight_kg {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.age_years {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.gender {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.vaccine_status {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.vaccination_complete {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.description {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.location {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.image_url {
            query_builder = query_builder.bind(v);
        }
        if let Some(v) = req.available {
            query_builder = query_builder.bind(v);
        }

        query_builder = query_builder.bind(product_id);
        query_builder = query_builder.bind(seller_id);

        let result = query_builder.fetch_optional(pool).await?;
        match result {
            Some(row) => Ok(Some(row_to_product(&row)?)),
            None => Ok(None),
        }
    }

    pub async fn delete_product(
        pool: &PgPool,
        product_id: Uuid,
        seller_id: Uuid,
    ) -> Result<bool, sqlx::Error> {
        let result = sqlx::query(
            "DELETE FROM products WHERE id = $1 AND seller_id = $2"
        )
        .bind(product_id)
        .bind(seller_id)
        .execute(pool)
        .await?;

        Ok(result.rows_affected() > 0)
    }

    pub async fn get_seller_products(
        pool: &PgPool,
        seller_id: Uuid,
        limit: i64,
        offset: i64,
    ) -> Result<Vec<Product>, sqlx::Error> {
        let rows = sqlx::query(
            r#"
            SELECT * FROM products
            WHERE seller_id = $1
            ORDER BY created_at DESC
            LIMIT $2 OFFSET $3
            "#
        )
        .bind(seller_id)
        .bind(limit)
        .bind(offset)
        .fetch_all(pool)
        .await?;

        let mut products = Vec::new();
        for row in rows {
            products.push(row_to_product(&row)?);
        }
        Ok(products)
    }

    pub async fn get_products_with_filters(
        pool: &PgPool,
        filters: ProductFilters,
    ) -> Result<Vec<(Product, Option<String>)>, sqlx::Error> {
        let mut query = String::from(
            r#"
            SELECT
                p.id, p.seller_id, p.type as animal_type, p.name, p.breed, p.price,
                p.weight_kg, p.age_years, p.gender, p.vaccine_status, p.vaccination_complete,
                p.description, p.location, p.image_url, p.available,
                p.created_at, p.updated_at,
                u.name as seller_name
            FROM products p
            LEFT JOIN users u ON p.seller_id = u.id
            WHERE p.available = TRUE
            "#
        );

        let mut param_index = 1;
        let mut params: Vec<String> = Vec::new();

        if let Some(ref animal_type) = filters.animal_type {
            query.push_str(&format!(" AND p.type = ${}", param_index));
            params.push(animal_type.clone());
            param_index += 1;
        }

        if let Some(min_price) = filters.min_price {
            query.push_str(&format!(" AND p.price >= ${}::numeric", param_index));
            params.push(min_price.to_string());
            param_index += 1;
        }

        if let Some(max_price) = filters.max_price {
            query.push_str(&format!(" AND p.price <= ${}::numeric", param_index));
            params.push(max_price.to_string());
            param_index += 1;
        }

        if let Some(ref location) = filters.location {
            query.push_str(&format!(" AND p.location ILIKE ${}", param_index));
            params.push(format!("%{}%", location));
            param_index += 1;
        }

        if let Some(ref search) = filters.search {
            query.push_str(&format!(" AND (p.name ILIKE ${} OR p.description ILIKE ${})", param_index, param_index + 1));
            params.push(format!("%{}%", search));
            params.push(format!("%{}%", search));
            param_index += 2;
        }

        query.push_str(" ORDER BY p.created_at DESC");
        query.push_str(&format!(" LIMIT ${}::int OFFSET ${}::int", param_index, param_index + 1));

        let mut query_builder = sqlx::query(&query);

        for param in params {
            query_builder = query_builder.bind(param);
        }

        query_builder = query_builder.bind(filters.limit.to_string());
        query_builder = query_builder.bind(filters.offset.to_string());

        let rows = query_builder.fetch_all(pool).await?;

        let mut results = Vec::new();
        for row in rows {
            let product = Product {
                id: row.try_get("id")?,
                seller_id: row.try_get("seller_id")?,
                animal_type: row.try_get("animal_type")?,
                name: row.try_get("name")?,
                breed: row.try_get("breed")?,
                price: row.try_get("price")?,
                weight_kg: row.try_get("weight_kg")?,
                age_years: row.try_get("age_years")?,
                gender: row.try_get("gender")?,
                vaccine_status: row.try_get("vaccine_status")?,
                vaccination_complete: row.try_get("vaccination_complete")?,
                description: row.try_get("description")?,
                location: row.try_get("location")?,
                image_url: row.try_get("image_url")?,
                available: row.try_get("available")?,
                created_at: row.try_get("created_at")?,
                updated_at: row.try_get("updated_at")?,
            };
            let seller_name: Option<String> = row.try_get("seller_name")?;
            results.push((product, seller_name));
        }
        Ok(results)
    }
}
