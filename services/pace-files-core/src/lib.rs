//! Shared, unprivileged core for the PaceOS Files service.
//!
//! This crate deliberately contains no filesystem access and no D-Bus server.
//! It validates request data before a platform adapter (initially GIO) performs
//! an operation under the logged-in user's existing permissions.

use std::fmt;
use url::Url;

pub const API_VERSION: u32 = 1;
pub const DEFAULT_PAGE_SIZE: u32 = 100;
pub const MAX_PAGE_SIZE: u32 = 500;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ValidationError {
    InvalidUri,
    UnsupportedScheme,
    EmbeddedCredentials,
    InvalidName,
    InvalidPageSize,
}

impl fmt::Display for ValidationError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let message = match self {
            Self::InvalidUri => "URI non valido",
            Self::UnsupportedScheme => "Schema URI non supportato",
            Self::EmbeddedCredentials => "Le credenziali non possono essere incluse nell'URI",
            Self::InvalidName => "Nome non valido",
            Self::InvalidPageSize => "Dimensione pagina fuori intervallo",
        };
        f.write_str(message)
    }
}

impl std::error::Error for ValidationError {}

/// URI validato per il backend GIO. Non implica che la risorsa sia montata
/// o raggiungibile: il backend deve verificarlo al momento dell'operazione.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ResourceUri(String);

impl ResourceUri {
    pub fn parse(input: &str) -> Result<Self, ValidationError> {
        if input.is_empty() || input.trim() != input || input.chars().any(char::is_control) {
            return Err(ValidationError::InvalidUri);
        }

        let parsed = Url::parse(input).map_err(|_| ValidationError::InvalidUri)?;
        let scheme = parsed.scheme();
        if !matches!(scheme, "file" | "smb" | "nfs" | "dav" | "davs") {
            return Err(ValidationError::UnsupportedScheme);
        }
        if !parsed.username().is_empty() || parsed.password().is_some() {
            return Err(ValidationError::EmbeddedCredentials);
        }
        if scheme == "file" && parsed.host_str().is_some() && parsed.host_str() != Some("localhost") {
            return Err(ValidationError::InvalidUri);
        }

        Ok(Self(parsed.to_string()))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

/// A single filesystem component, never a path or URI.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DisplayName(String);

impl DisplayName {
    pub fn parse(input: &str) -> Result<Self, ValidationError> {
        if input.is_empty()
            || input == "."
            || input == ".."
            || input.chars().any(|c| c == '/' || c == '\\' || c == '\0' || c.is_control())
        {
            return Err(ValidationError::InvalidName);
        }
        Ok(Self(input.to_owned()))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

pub fn validate_page_size(requested: u32) -> Result<u32, ValidationError> {
    if requested == 0 || requested > MAX_PAGE_SIZE {
        return Err(ValidationError::InvalidPageSize);
    }
    Ok(requested)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_local_and_supported_remote_uris() {
        assert!(ResourceUri::parse("file:///home/alice/Documents").is_ok());
        assert!(ResourceUri::parse("smb://nas.local/shared").is_ok());
        assert!(ResourceUri::parse("davs://files.example.test/archive").is_ok());
    }

    #[test]
    fn rejects_unknown_schemes_and_embedded_credentials() {
        assert_eq!(ResourceUri::parse("https://example.test/").unwrap_err(), ValidationError::UnsupportedScheme);
        assert_eq!(ResourceUri::parse("smb://alice:secret@nas.local/share").unwrap_err(), ValidationError::EmbeddedCredentials);
    }

    #[test]
    fn accepts_only_single_safe_names() {
        assert!(DisplayName::parse("Documenti 2026").is_ok());
        assert!(DisplayName::parse("Relazione-é").is_ok());
        assert!(DisplayName::parse("../escape").is_err());
        assert!(DisplayName::parse("folder/name").is_err());
        assert!(DisplayName::parse(".").is_err());
    }

    #[test]
    fn bounds_directory_page_size() {
        assert_eq!(validate_page_size(100), Ok(100));
        assert!(validate_page_size(0).is_err());
        assert!(validate_page_size(501).is_err());
    }
}
