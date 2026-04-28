use bcrypt::{hash, DEFAULT_COST};

fn main() {
    let password = "password123";
    match hash(password, DEFAULT_COST) {
        Ok(hash) => println!("{}", hash),
        Err(e) => println!("Error: {}", e),
    }
}
