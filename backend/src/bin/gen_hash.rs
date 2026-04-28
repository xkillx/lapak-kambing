use bcrypt::{hash, DEFAULT_COST};

fn main() {
    let password = "password123";
    match hash(password, DEFAULT_COST) {
        Ok(h) => println!("{}", h),
        Err(e) => eprintln!("Error: {}", e),
    }
}
