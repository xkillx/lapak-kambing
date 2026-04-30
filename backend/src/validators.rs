// Centralized validation layer
// Custom validators for input validation

use validator::ValidationError;
use regex::Regex;

// Custom validator for password strength
pub fn validate_password_strength(password: &str) -> Result<(), ValidationError> {
    if password.len() < 8 {
        return Err(ValidationError::new("password_too_short"));
    }

    let has_upper = password.chars().any(|c| c.is_uppercase());
    let has_lower = password.chars().any(|c| c.is_lowercase());
    let has_digit = password.chars().any(|c| c.is_ascii_digit());

    if !has_upper || !has_lower || !has_digit {
        return Err(ValidationError::new("password_weak"));
    }

    Ok(())
}

// Custom validator for product name
pub fn validate_product_name(name: &str) -> Result<(), ValidationError> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err(ValidationError::new("name_empty"));
    }
    if trimmed.len() > 255 {
        return Err(ValidationError::new("name_too_long"));
    }
    Ok(())
}

// Custom validator for animal type
pub fn validate_animal_type(animal_type: &str) -> Result<(), ValidationError> {
    match animal_type {
        "kambing" | "sapi" | "domba" => Ok(()),
        _ => Err(ValidationError::new("invalid_animal_type")),
    }
}

// Custom validator for gender
pub fn validate_gender(gender: &str) -> Result<(), ValidationError> {
    match gender {
        "jantan" | "betina" => Ok(()),
        _ => Err(ValidationError::new("invalid_gender")),
    }
}

// Custom validator for positive numbers (price, weight, age)
pub fn validate_positive(value: f64) -> Result<(), ValidationError> {
    if value <= 0.0 {
        return Err(ValidationError::new("must_be_positive"));
    }
    Ok(())
}

// Custom validator for non-negative numbers (price can be 0)
pub fn validate_non_negative(value: f64) -> Result<(), ValidationError> {
    if value < 0.0 {
        return Err(ValidationError::new("must_be_non_negative"));
    }
    Ok(())
}

// Custom validator for phone number (Indonesia format)
pub fn validate_phone_number(phone: &str) -> Result<(), ValidationError> {
    let trimmed = phone.trim();

    // Allow empty (optional field)
    if trimmed.is_empty() {
        return Ok(());
    }

    // Indonesia phone format: +628... or 08...
    let phone_regex = Regex::new(r"^(\+62|62|0)8[1-9][0-9]{6,11}$").unwrap();

    if !phone_regex.is_match(trimmed) {
        return Err(ValidationError::new("invalid_phone_format"));
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_password_strength() {
        assert!(validate_password_strength("Abc12345").is_ok());
        assert!(validate_password_strength("abc").is_err());
        assert!(validate_password_strength("abcdefgh").is_err()); // no upper/digit
        assert!(validate_password_strength("ABCDEFGH").is_err()); // no lower/digit
        assert!(validate_password_strength("12345678").is_err()); // no upper/lower
    }

    #[test]
    fn test_product_name() {
        assert!(validate_product_name("Kambing Sehat").is_ok());
        assert!(validate_product_name("").is_err());
        assert!(validate_product_name("   ").is_err());
        assert!(validate_product_name("a".repeat(300).as_str()).is_err());
    }

    #[test]
    fn test_animal_type() {
        assert!(validate_animal_type("kambing").is_ok());
        assert!(validate_animal_type("sapi").is_ok());
        assert!(validate_animal_type("domba").is_ok());
        assert!(validate_animal_type("kucing").is_err());
    }

    #[test]
    fn test_phone_number() {
        assert!(validate_phone_number("08123456789").is_ok());
        assert!(validate_phone_number("628123456789").is_ok());
        assert!(validate_phone_number("+628123456789").is_ok());
        assert!(validate_phone_number("").is_ok()); // optional
        assert!(validate_phone_number("12345").is_err());
    }
}
