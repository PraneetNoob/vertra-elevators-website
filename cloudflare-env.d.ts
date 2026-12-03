declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    ADMIN_EMAIL?: string;
    LEAD_NOTIFICATION_EMAIL?: string;
    PUBLIC_SITE_URL?: string;
    TWILIO_API_KEY_SID?: string;
    TWILIO_API_KEY_SECRET?: string;
    TWILIO_VERIFY_SERVICE_SID?: string;
    VERTRA_SESSION_SECRET?: string;
  }
}
