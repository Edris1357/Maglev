//! The debrid error vocabulary: one code per way a service can say no, and the plain-English title for each.
//!
//! Codes are the `DEBRID_*` set in `handbook/engine-boundary.md`. Titles follow the error table in the design: they say
//! what happened in plain words, never a service code. `message()` is safe to show and to log.

use std::time::Duration;

use super::Service;

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub enum DebridCode {
    /// The key was revoked, reset or never valid.
    SignIn,
    /// AllDebrid wants the user to confirm a new sign-in place by email.
    Confirm,
    AccountClosed,
    /// The plan doesn't allow it, or premium ended.
    Plan,
    /// The service's plan can't be used from apps at all (TorBox Free). Nothing but a paid plan changes that.
    PlanNoApps,
    /// The torrent is bigger than the plan's size cap.
    TooLarge,
    /// Active slots full, or the adds for the day or month are used.
    Limit,
    /// The download allowance is used.
    Quota,
    /// The service is down, busy, rate limiting, or Maglev could not reach it. Retried by itself.
    Unavailable,
    /// The service gave up on the torrent.
    Failed,
    Refused,
    /// The service refuses this network (VPN or server address).
    NetworkRefused,
    /// The torrent is no longer on the service.
    Gone,
    OtherAccount,
    /// The service answered in a way Maglev does not understand.
    Unknown,
    /// The magnet or torrent is not valid. Sent as the existing `INVALID_SOURCE` code.
    InvalidSource,
    // The three below are not errors for the user. They steer the job and never reach the screen.
    /// TorBox `DUPLICATE_ITEM`: the torrent is already on the account. The job uses that copy.
    AlreadyOnService,
    /// TorBox `DOWNLOAD_NOT_CACHED` for an add made with `add_only_if_cached`: nothing was added.
    NotCached,
    /// The sign-in code is not used yet. Keep polling.
    AuthPending,
}

impl DebridCode {
    /// The wire code. The internal steering kinds have none.
    pub fn as_str(&self) -> Option<&'static str> {
        Some(match self {
            DebridCode::SignIn => "DEBRID_SIGN_IN",
            DebridCode::Confirm => "DEBRID_CONFIRM",
            DebridCode::AccountClosed => "DEBRID_ACCOUNT_CLOSED",
            DebridCode::Plan => "DEBRID_PLAN",
            DebridCode::PlanNoApps => "DEBRID_PLAN_NO_APPS",
            DebridCode::TooLarge => "DEBRID_TOO_LARGE",
            DebridCode::Limit => "DEBRID_LIMIT",
            DebridCode::Quota => "DEBRID_QUOTA",
            DebridCode::Unavailable => "DEBRID_UNAVAILABLE",
            DebridCode::Failed => "DEBRID_FAILED",
            DebridCode::Refused => "DEBRID_REFUSED",
            DebridCode::NetworkRefused => "DEBRID_NETWORK_REFUSED",
            DebridCode::Gone => "DEBRID_GONE",
            DebridCode::OtherAccount => "DEBRID_OTHER_ACCOUNT",
            DebridCode::Unknown => "DEBRID_UNKNOWN",
            DebridCode::InvalidSource => "INVALID_SOURCE",
            DebridCode::AlreadyOnService | DebridCode::NotCached | DebridCode::AuthPending => return None,
        })
    }

    /// Plain Persian title. Uses the service's name where the design does.
    pub fn title(&self, service: Service) -> String {
        let n = service.display();
        match self {
            DebridCode::SignIn => format!("{n} شما را بیرون کرد"),
            DebridCode::Confirm => format!("{n} می‌خواهد این ورود را تأیید کنید"),
            DebridCode::AccountClosed => format!("{n} این حساب را بسته است"),
            DebridCode::Plan => format!("طرح {n} شما این را اجازه نمی‌دهد"),
            DebridCode::PlanNoApps => format!("طرح {n} شما از برنامه‌ها به کار نمی‌رود"),
            DebridCode::TooLarge => format!("برای طرح {n} شما زیادی بزرگ است"),
            DebridCode::Limit => format!("حساب {n} شما پر است"),
            DebridCode::Quota => format!("سهمیهٔ دانلود امروز {n} را مصرف کرده‌اید"),
            DebridCode::Unavailable => format!("{n} پاسخ نمی‌دهد"),
            DebridCode::Failed => format!("{n} این تورنت را نیاورد"),
            DebridCode::Refused => format!("{n} این تورنت را رد کرد"),
            DebridCode::NetworkRefused => format!("{n} این شبکه را اجازه نمی‌دهد"),
            DebridCode::Gone => format!("این تورنت دیگر روی {n} نیست"),
            DebridCode::OtherAccount => format!("این با حساب {n} دیگری فرستاده شده بود"),
            DebridCode::Unknown => format!("{n} جوری پاسخ داد که دانلودر ادریس نمی‌فهمد"),
            DebridCode::InvalidSource => "این لینک مگنت معتبر نیست".to_string(),
            DebridCode::AlreadyOnService => format!("این تورنت از قبل روی {n} است"),
            DebridCode::NotCached => format!("{n} هنوز این را ندارد"),
            DebridCode::AuthPending => "در انتظار ورود شما".to_string(),
        }
    }

    /// True when waiting and trying again can fix it without the user.
    pub fn is_transient(&self) -> bool {
        matches!(self, DebridCode::Unavailable)
    }
}

/// A failed service call. `message` is the plain title; it never holds a token, link, hash or file name.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DebridError {
    pub service: Service,
    pub code: DebridCode,
    pub message: String,
    pub http_status: Option<u16>,
    /// The service's own error code (for example `ACTIVE_LIMIT`). Safe to copy into "Copy details".
    pub service_code: Option<String>,
    pub retry_after: Option<Duration>,
}

impl DebridError {
    pub fn new(service: Service, code: DebridCode, http_status: Option<u16>, service_code: Option<String>) -> Self {
        DebridError {
            service,
            code,
            message: code.title(service),
            http_status,
            service_code,
            retry_after: None,
        }
    }

    pub fn with_retry_after(mut self, d: Option<Duration>) -> Self {
        self.retry_after = d;
        self
    }

    /// An answer that could not be read (not JSON, wrong shape).
    pub fn unreadable(service: Service, http_status: Option<u16>) -> Self {
        DebridError::new(service, DebridCode::Unknown, http_status, None)
    }

    /// The call never got an answer (DNS, connect, timeout). Retried by itself.
    pub fn unreachable(service: Service) -> Self {
        DebridError::new(service, DebridCode::Unavailable, None, None)
    }

    /// The service looked at the request and said no for good: trying the same thing again will not change the answer.
    /// A rejected key, a busy service and an answer Maglev could not read are not refusals.
    pub fn refuses_add(&self) -> bool {
        match self.code {
            DebridCode::Limit
            | DebridCode::Plan
            | DebridCode::PlanNoApps
            | DebridCode::TooLarge
            | DebridCode::InvalidSource | DebridCode::AccountClosed | DebridCode::Confirm | DebridCode::NetworkRefused => true,
            DebridCode::SignIn | DebridCode::Unavailable | DebridCode::Unknown => false,
            _ => self.service_code.is_some() && self.http_status.map(|s| (400..500).contains(&s)).unwrap_or(false),
        }
    }
}

/// The first HTTP-level classification, used when the body gives no service code: 429, 503 and 5xx mean
/// "try again later"; 401 means the key; everything else (a 403 included, which a service also uses for a plan
/// limit) is not understood.
pub fn code_from_status(status: u16) -> DebridCode {
    match status {
        401 => DebridCode::SignIn,
        429 | 500..=599 => DebridCode::Unavailable,
        _ => DebridCode::Unknown,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn titles_match_the_design_table() {
        assert_eq!(DebridCode::SignIn.title(Service::TorBox), "TorBox شما را بیرون کرد");
        assert_eq!(DebridCode::Limit.title(Service::TorBox), "حساب TorBox شما پر است");
        assert_eq!(DebridCode::PlanNoApps.title(Service::TorBox), "طرح TorBox شما از برنامه‌ها به کار نمی‌رود");
        assert_eq!(DebridCode::TooLarge.title(Service::TorBox), "برای طرح TorBox شما زیادی بزرگ است");
        assert_eq!(DebridCode::NetworkRefused.title(Service::AllDebrid), "AllDebrid این شبکه را اجازه نمی‌دهد");
    }

    #[test]
    fn steering_kinds_have_no_wire_code() {
        assert!(DebridCode::AlreadyOnService.as_str().is_none());
        assert!(DebridCode::NotCached.as_str().is_none());
        assert!(DebridCode::AuthPending.as_str().is_none());
        assert_eq!(DebridCode::Unknown.as_str(), Some("DEBRID_UNKNOWN"));
        assert_eq!(DebridCode::PlanNoApps.as_str(), Some("DEBRID_PLAN_NO_APPS"));
        assert_eq!(DebridCode::TooLarge.as_str(), Some("DEBRID_TOO_LARGE"));
    }
}
