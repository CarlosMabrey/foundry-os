use foundry_protocol::ErrorCode;
use serde_json::{Value, json};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum DomainError {
    #[error("amount must be between -1000 and 1000 and cannot be zero")]
    InvalidAmount,
    #[error("expected revision {expected}, current revision is {actual}")]
    RevisionConflict { expected: i64, actual: i64 },
    #[error("fixture value overflow")]
    Overflow,
}

impl DomainError {
    pub fn code(&self) -> ErrorCode {
        match self {
            Self::RevisionConflict { .. } => ErrorCode::RevisionConflict,
            _ => ErrorCode::ValidationFailed,
        }
    }
    pub fn retryable(&self) -> bool {
        matches!(self, Self::RevisionConflict { .. })
    }
    pub fn details(&self) -> Value {
        match self {
            Self::RevisionConflict { expected, actual } => {
                json!({"expectedRevision": expected, "actualRevision": actual})
            }
            _ => Value::Null,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct FixtureState {
    pub value: i64,
    pub revision: i64,
}

impl FixtureState {
    pub fn increment(
        self,
        amount: i64,
        expected_revision: Option<i64>,
    ) -> Result<Self, DomainError> {
        if amount == 0 || !(-1000..=1000).contains(&amount) {
            return Err(DomainError::InvalidAmount);
        }
        if let Some(expected) = expected_revision
            && expected != self.revision
        {
            return Err(DomainError::RevisionConflict {
                expected,
                actual: self.revision,
            });
        }
        Ok(Self {
            value: self
                .value
                .checked_add(amount)
                .ok_or(DomainError::Overflow)?,
            revision: self.revision + 1,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn increments_and_revises() {
        assert_eq!(
            FixtureState {
                value: 2,
                revision: 4
            }
            .increment(3, Some(4))
            .unwrap(),
            FixtureState {
                value: 5,
                revision: 5
            }
        );
    }
    #[test]
    fn rejects_stale_revision() {
        assert!(matches!(
            FixtureState {
                value: 0,
                revision: 2
            }
            .increment(1, Some(1)),
            Err(DomainError::RevisionConflict { .. })
        ));
    }
    #[test]
    fn rejects_unbounded_amount() {
        assert!(matches!(
            FixtureState {
                value: 0,
                revision: 0
            }
            .increment(1001, None),
            Err(DomainError::InvalidAmount)
        ));
    }
}
