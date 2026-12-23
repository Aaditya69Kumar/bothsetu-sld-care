import os
import json
import uuid
import re
import hmac
import html
import hashlib
import secrets
import smtplib
import base64
import urllib.request
import urllib.parse
from email.message import EmailMessage
from email.utils import formatdate, make_msgid, parseaddr
from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

from screening_kit import (
    AREA_META,
    SCREENING_NOTICE,
    VISION_HEARING_STEP,
    evaluate_screening,
    get_result_level,
)

_ENV_FILE = os.path.join(os.path.dirname(__file__), ".env")
_LAST_ENV_MTIME: Optional[float] = None


def _reload_env_if_changed() -> None:
    global _LAST_ENV_MTIME
    try:
        mtime = os.path.getmtime(_ENV_FILE) if os.path.exists(_ENV_FILE) else None
    except OSError:
        mtime = None
    if mtime != _LAST_ENV_MTIME:
        load_dotenv(_ENV_FILE, override=True)
        _LAST_ENV_MTIME = mtime


_reload_env_if_changed()

OTP_TTL_SECONDS = 300
OTP_RESEND_COOLDOWN_SECONDS = 30
OTP_MAX_ATTEMPTS = 5


def _clean_email(value: Optional[str]) -> str:
    return (value or "").strip().lower()


def _normalize_phone(value: Optional[str]) -> str:
    raw = (value or "").strip()
    if not raw:
        return ""
    compact = re.sub(r"[\s\-\(\)\.]+", "", raw)
    if compact.startswith("00"):
        compact = "+" + compact[2:]
    return compact


def _phones_match(a: Optional[str], b: Optional[str]) -> bool:
    na = _normalize_phone(a)
    nb = _normalize_phone(b)
    if not na or not nb:
        return False
    return na == nb or na.lstrip("+") == nb.lstrip("+")


def _is_valid_email(email: str) -> bool:
    return bool(re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email))


def _is_valid_phone(phone: str) -> bool:
    return bool(re.match(r"^\+?\d{7,15}$", phone))


def _mask_contact(contact_type: str, contact_value: str) -> str:
    if contact_type == "email" and "@" in contact_value:
        local, domain = contact_value.split("@", 1)
        prefix = local[:2] if len(local) > 2 else local[:1]
        return f"{prefix}***@{domain}"
    if len(contact_value) > 4:
        return f"{'•' * max(4, len(contact_value) - 4)}{contact_value[-4:]}"
    return contact_value


def _hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return f"pbkdf2_sha256${salt.hex()}${digest.hex()}"


def _verify_password(password: str, stored_hash: Optional[str]) -> bool:
    if not stored_hash or not stored_hash.startswith("pbkdf2_sha256$"):
        return False
    try:
        _, salt_hex, hash_hex = stored_hash.split("$", 2)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
        actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


def _sanitize_user(user: Dict[str, Any]) -> Dict[str, Any]:
    return {k: v for k, v in user.items() if k not in ("password", "password_hash")}


def _hash_otp(verification_id: str, otp_code: str) -> str:
    return hashlib.sha256(f"{verification_id}:{otp_code.strip()}".encode("utf-8")).hexdigest()


def _generate_otp() -> str:
    return f"{secrets.randbelow(1000000):06d}"


def _extract_email_addr(raw: str) -> str:
    _, addr = parseaddr((raw or "").strip())
    return addr.strip().lower()


def _warn_if_freemail_dmarc(sender_email: str, provider_name: str) -> None:
    addr = _extract_email_addr(sender_email)
    if "@" not in addr:
        return
    domain = addr.split("@", 1)[1]
    if domain in ("gmail.com", "googlemail.com", "yahoo.com", "outlook.com", "hotmail.com", "live.com"):
        print(
            f"[OTP WARNING] Sending via {provider_name} with From '{addr}' fails DMARC alignment "
            f"and often lands in Spam. Use a verified custom domain (SPF/DKIM/DMARC) or EMAIL_WEBHOOK_URL."
        )


def _build_otp_email_subject(user_name: str) -> str:
    clean_name = (user_name or "").strip()
    if clean_name:
        return f"BodhSetu verification code for {clean_name}"
    return "Your BodhSetu verification code"


def _build_otp_email_text(otp_code: str, user_name: str, contact_value: str = "") -> str:
    clean_name = (user_name or "").strip() or "there"
    ttl_mins = OTP_TTL_SECONDS // 60
    reason_line = (
        f"You are receiving this email because {contact_value} was entered to create a BodhSetu — SLD Care account.\n"
        if contact_value
        else "You are receiving this email because someone started creating a BodhSetu — SLD Care account with this address.\n"
    )
    return (
        f"Hi {clean_name},\n\n"
        f"Your BodhSetu verification code is: {otp_code}\n\n"
        f"Enter this 6-digit code in the BodhSetu mobile app within {ttl_mins} minutes to complete your registration.\n\n"
        f"{reason_line}"
        "If you did not request this account, you can safely ignore this message.\n\n"
        "— BodhSetu Team (Specific Learning Disabilities Support App)\n"
    )


def _build_otp_email_html(otp_code: str, user_name: str, contact_value: str = "") -> str:
    safe_name = html.escape((user_name or "").strip() or "there")
    safe_code = html.escape(otp_code)
    safe_email = html.escape(contact_value or "this email address")
    ttl_mins = OTP_TTL_SECONDS // 60
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>BodhSetu Sign-Up Verification Code</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #F4F7F3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #1F2937;">
  <span style="display: none !important; visibility: hidden; opacity: 0; color: transparent; height: 0; width: 0; overflow: hidden;">
    Your BodhSetu sign-up verification code is {safe_code} (valid for {ttl_mins} minutes).
  </span>
  <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #DCE8D9; border-radius: 16px; overflow: hidden;">
    <div style="background-color: #2D5A43; padding: 18px 24px; color: #FFFFFF;">
      <p style="margin: 0; font-size: 16px; font-weight: 700; letter-spacing: 0.3px;">BodhSetu &mdash; SLD Care App</p>
      <p style="margin: 4px 0 0; font-size: 12px; color: #D7EAE0;">Bridging Learning with Care</p>
    </div>
    <div style="padding: 24px;">
      <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.5; color: #24332A;">Hi {safe_name},</p>
      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.55; color: #37493D;">
        Use the 6-digit verification code below in the BodhSetu app to confirm your email and finish creating your account:
      </p>
      <div style="margin: 20px 0; padding: 16px 20px; background-color: #FAFDF9; border: 1px solid #D5E4D3; border-radius: 12px; text-align: center;">
        <span style="font-size: 26px; font-weight: 700; letter-spacing: 5px; color: #1B3B2B; font-family: 'Courier New', Courier, monospace;">{safe_code}</span>
      </div>
      <p style="margin: 0 0 16px; font-size: 13px; line-height: 1.5; color: #4B5E52;">
        This code remains valid for <strong>{ttl_mins} minutes</strong>. Please enter it directly inside the BodhSetu app.
      </p>
      <hr style="border: none; border-top: 1px solid #E8EFE6; margin: 20px 0 14px;" />
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #6B7B70;">
        You received this automated message because <strong>{safe_email}</strong> was entered on the BodhSetu sign-up screen. If this was not you, please disregard this email.
      </p>
    </div>
  </div>
</body>
</html>"""


def _dispatch_email_webhook(contact_value: str, otp_code: str, user_name: str) -> None:
    webhook_url = os.getenv("EMAIL_WEBHOOK_URL", "").strip()
    webhook_secret = os.getenv("EMAIL_WEBHOOK_SECRET", "").strip()
    sender_name = os.getenv("EMAIL_WEBHOOK_FROM_NAME", "").strip() or "BodhSetu Team"
    payload = json.dumps({
        "to": contact_value,
        "name": user_name or "",
        "senderName": sender_name,
        "subject": _build_otp_email_subject(user_name),
        "html": _build_otp_email_html(otp_code, user_name, contact_value),
        "text": _build_otp_email_text(otp_code, user_name, contact_value),
        "otp": otp_code,
        "secret": webhook_secret,
    }).encode("utf-8")
    req = urllib.request.Request(
        webhook_url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "BodhSetu-API/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw_body = resp.read().decode("utf-8", errors="ignore").strip()
        if raw_body:
            try:
                parsed = json.loads(raw_body)
                if isinstance(parsed, dict) and parsed.get("ok") is False:
                    raise ValueError(parsed.get("error") or "Email webhook rejected request.")
            except json.JSONDecodeError:
                pass
        print(f"[OTP] Sent Webhook email OTP to {contact_value}")
    except ValueError:
        raise
    except urllib.error.HTTPError as e:
        err_text = e.read().decode("utf-8", errors="ignore")
        raise ValueError(f"Email webhook delivery failed: {err_text or e}")
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise ValueError(f"Network error contacting email webhook service: {e}")


def _dispatch_email_resend(contact_value: str, otp_code: str, user_name: str) -> None:
    api_key = os.getenv("RESEND_API_KEY", "").strip()
    from_addr = (
        os.getenv("RESEND_FROM", "").strip()
        or os.getenv("SMTP_FROM", "").strip()
        or "BodhSetu Team <onboarding@resend.dev>"
    )
    reply_to = os.getenv("SMTP_REPLY_TO", "").strip() or _extract_email_addr(from_addr)
    _warn_if_freemail_dmarc(from_addr, "Resend")
    body_obj: Dict[str, Any] = {
        "from": from_addr,
        "to": [contact_value],
        "subject": _build_otp_email_subject(user_name),
        "html": _build_otp_email_html(otp_code, user_name, contact_value),
        "text": _build_otp_email_text(otp_code, user_name, contact_value),
        "headers": {"X-Entity-Ref-ID": str(uuid.uuid4())},
    }
    if reply_to:
        body_obj["reply_to"] = reply_to
    payload = json.dumps(body_obj).encode("utf-8")
    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=payload,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "BodhSetu-API/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            resp.read()
        print(f"[OTP] Sent Resend email OTP to {contact_value}")
    except urllib.error.HTTPError as e:
        err_text = e.read().decode("utf-8", errors="ignore")
        raise ValueError(f"Email delivery failed via Resend: {err_text or e}")
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise ValueError(f"Network error contacting Resend email service: {e}")


def _dispatch_email_brevo(contact_value: str, otp_code: str, user_name: str) -> None:
    api_key = os.getenv("BREVO_API_KEY", "").strip()
    sender_email = (
        os.getenv("BREVO_SENDER_EMAIL", "").strip()
        or os.getenv("SMTP_USER", "").strip()
    )
    sender_name = os.getenv("BREVO_SENDER_NAME", "").strip() or "BodhSetu Team"
    if not sender_email:
        raise ValueError("BREVO_SENDER_EMAIL (or SMTP_USER) must be set when using BREVO_API_KEY.")
    reply_to = os.getenv("SMTP_REPLY_TO", "").strip() or sender_email
    _warn_if_freemail_dmarc(sender_email, "Brevo")
    payload = json.dumps({
        "sender": {"name": sender_name, "email": sender_email},
        "replyTo": {"name": sender_name, "email": reply_to},
        "to": [{"email": contact_value, "name": user_name or contact_value}],
        "subject": _build_otp_email_subject(user_name),
        "htmlContent": _build_otp_email_html(otp_code, user_name, contact_value),
        "textContent": _build_otp_email_text(otp_code, user_name, contact_value),
        "headers": {"X-Entity-Ref-ID": str(uuid.uuid4())},
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=payload,
        headers={
            "api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            resp.read()
        print(f"[OTP] Sent Brevo email OTP to {contact_value}")
    except urllib.error.HTTPError as e:
        err_text = e.read().decode("utf-8", errors="ignore")
        raise ValueError(f"Email delivery failed via Brevo: {err_text or e}")
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise ValueError(f"Network error contacting Brevo email service: {e}")


def _dispatch_email_smtp(contact_value: str, otp_code: str, user_name: str) -> bool:
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASS", "").strip()
    smtp_port = int((os.getenv("SMTP_PORT", "587") or "587").strip())
    smtp_from = os.getenv("SMTP_FROM", "").strip() or f"BodhSetu Team <{smtp_user}>"
    sender_addr = _extract_email_addr(smtp_from) or _extract_email_addr(smtp_user)
    sender_domain = sender_addr.split("@", 1)[1] if "@" in sender_addr else None
    reply_to = os.getenv("SMTP_REPLY_TO", "").strip() or sender_addr

    msg = EmailMessage()
    msg["Subject"] = _build_otp_email_subject(user_name)
    msg["From"] = smtp_from
    msg["To"] = contact_value
    if reply_to:
        msg["Reply-To"] = reply_to
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain=sender_domain)
    msg["X-Entity-Ref-ID"] = str(uuid.uuid4())
    msg["X-Auto-Response-Suppress"] = "OOF, AutoReply"
    msg.set_content(_build_otp_email_text(otp_code, user_name, contact_value))
    msg.add_alternative(_build_otp_email_html(otp_code, user_name, contact_value), subtype="html")
    try:
        if smtp_port == 465:
            with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=6) as server:
                server.login(smtp_user, smtp_pass)
                server.send_message(msg)
        else:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=6) as server:
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.send_message(msg)
        print(f"[OTP] Sent SMTP email OTP to {contact_value}")
        return True
    except smtplib.SMTPAuthenticationError as auth_err:
        raise ValueError(
            "Email SMTP login failed. Check SMTP_USER and Gmail App Password (SMTP_PASS) in environment settings."
        ) from auth_err
    except (OSError, TimeoutError, smtplib.SMTPConnectError, smtplib.SMTPServerDisconnected) as net_err:
        # Many free cloud hosts (including Render Free) block outbound SMTP ports 25/465/587.
        print(f"[OTP] Direct SMTP unavailable ({net_err}); falling back to HTTPS/Supabase OTP.")
        return False
    except smtplib.SMTPException as smtp_err:
        raise ValueError(f"Email delivery failed: {smtp_err}") from smtp_err


def _twilio_post(url: str, sid: str, token: str, params: Dict[str, str], action_label: str) -> Dict[str, Any]:
    body = urllib.parse.urlencode(params).encode("utf-8")
    auth = base64.b64encode(f"{sid}:{token}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Basic {auth}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = resp.read().decode("utf-8", errors="ignore").strip()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        err_text = e.read().decode("utf-8", errors="ignore")
        try:
            err_json = json.loads(err_text)
            err_code = str(err_json.get("code") or "")
            err_msg = err_json.get("message") or err_text
            if err_code == "21608":
                err_msg = (
                    "Twilio Trial accounts can only send SMS to Verified Caller IDs. "
                    "Add this number in Twilio Console -> Verified Caller IDs, upgrade Twilio, "
                    "or use Twilio Verify / Fast2SMS."
                )
        except Exception:
            err_msg = err_text or str(e)
        raise ValueError(f"{action_label} via Twilio failed: {err_msg}")
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise ValueError(f"Network error contacting Twilio SMS service: {e}")


def _raise_if_partial_twilio_config() -> None:
    _reload_env_if_changed()
    if os.getenv("OTP_PROVIDER", "").strip().lower() in ("demo", "supabase"):
        return
    sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    verify_sid = os.getenv("TWILIO_VERIFY_SERVICE_SID", "").strip()
    from_num = os.getenv("TWILIO_FROM_NUMBER", "").strip()
    msg_sid = os.getenv("TWILIO_MESSAGING_SERVICE_SID", "").strip()
    any_twilio = bool(sid or token or verify_sid or from_num or msg_sid)
    if not any_twilio:
        return
    missing = []
    if not sid:
        missing.append("TWILIO_ACCOUNT_SID")
    if not token:
        missing.append("TWILIO_AUTH_TOKEN")
    if sid and token and not (verify_sid or from_num or msg_sid):
        missing.append("TWILIO_VERIFY_SERVICE_SID (or TWILIO_MESSAGING_SERVICE_SID / TWILIO_FROM_NUMBER)")
    if missing:
        raise ValueError(
            "Incomplete Twilio configuration on server — missing: "
            + ", ".join(missing)
            + ". Add all required Twilio variables in Render Environment and redeploy."
        )


def _is_twilio_verify_configured() -> bool:
    _raise_if_partial_twilio_config()
    if os.getenv("OTP_PROVIDER", "").strip().lower() in ("demo", "supabase"):
        return False
    return bool(
        os.getenv("TWILIO_ACCOUNT_SID", "").strip()
        and os.getenv("TWILIO_AUTH_TOKEN", "").strip()
        and os.getenv("TWILIO_VERIFY_SERVICE_SID", "").strip()
    )


def _get_otp_diagnostics_dict() -> Dict[str, Any]:
    _reload_env_if_changed()
    override = os.getenv("OTP_PROVIDER", "").strip().lower() or None
    sid = bool(os.getenv("TWILIO_ACCOUNT_SID", "").strip())
    token = bool(os.getenv("TWILIO_AUTH_TOKEN", "").strip())
    verify_sid = bool(os.getenv("TWILIO_VERIFY_SERVICE_SID", "").strip())
    msg_sid = bool(os.getenv("TWILIO_MESSAGING_SERVICE_SID", "").strip())
    from_num = bool(os.getenv("TWILIO_FROM_NUMBER", "").strip())
    fast2sms = bool(os.getenv("FAST2SMS_API_KEY", "").strip())

    sms_missing: List[str] = []
    if sid or token or verify_sid or msg_sid or from_num:
        if not sid:
            sms_missing.append("TWILIO_ACCOUNT_SID")
        if not token:
            sms_missing.append("TWILIO_AUTH_TOKEN")
        if not (verify_sid or msg_sid or from_num):
            sms_missing.append("TWILIO_VERIFY_SERVICE_SID_OR_SENDER")

    if override in ("demo", "supabase"):
        sms_provider = override
    elif sid and token and verify_sid:
        sms_provider = "twilio_verify"
    elif sid and token and (msg_sid or from_num):
        sms_provider = "twilio_sms"
    elif fast2sms:
        sms_provider = "fast2sms"
    elif os.getenv("SUPABASE_URL", "").strip() and os.getenv("SUPABASE_KEY", "").strip():
        sms_provider = "supabase_auth"
    else:
        sms_provider = "unconfigured"

    if override in ("demo", "supabase"):
        email_provider = override
    elif os.getenv("EMAIL_WEBHOOK_URL", "").strip():
        email_provider = "email_webhook"
    elif os.getenv("BREVO_API_KEY", "").strip():
        email_provider = "brevo"
    elif os.getenv("RESEND_API_KEY", "").strip():
        email_provider = "resend"
    elif os.getenv("SMTP_HOST", "").strip() and os.getenv("SMTP_USER", "").strip() and os.getenv("SMTP_PASS", "").strip():
        email_provider = "smtp_with_supabase_fallback"
    elif os.getenv("SUPABASE_URL", "").strip() and os.getenv("SUPABASE_KEY", "").strip():
        email_provider = "supabase_auth"
    else:
        email_provider = "unconfigured"

    return {
        "sms_provider": sms_provider,
        "sms_missing_vars": sms_missing,
        "email_provider": email_provider,
        "otp_provider_override": override,
    }


def _dispatch_twilio_verify_send(contact_value: str) -> str:
    sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    verify_sid = os.getenv("TWILIO_VERIFY_SERVICE_SID", "").strip()
    channel = (os.getenv("TWILIO_VERIFY_CHANNEL", "sms").strip().lower() or "sms")
    if channel not in ("sms", "whatsapp"):
        channel = "sms"
    _twilio_post(
        f"https://verify.twilio.com/v2/Services/{verify_sid}/Verifications",
        sid,
        token,
        {"To": contact_value, "Channel": channel},
        "Phone OTP send",
    )
    print(f"[OTP] Sent Twilio Verify ({channel}) OTP to {contact_value}")
    return channel


def _check_twilio_verify_code(contact_value: str, otp_code: str) -> bool:
    sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    verify_sid = os.getenv("TWILIO_VERIFY_SERVICE_SID", "").strip()
    if not (sid and token and verify_sid):
        raise ValueError("Twilio Verify credentials are missing on the server.")
    res = _twilio_post(
        f"https://verify.twilio.com/v2/Services/{verify_sid}/VerificationCheck",
        sid,
        token,
        {"To": contact_value, "Code": otp_code},
        "Phone OTP check",
    )
    return str(res.get("status") or "").lower() == "approved"


def _dispatch_sms_twilio(contact_value: str, otp_code: str) -> None:
    sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    from_num = os.getenv("TWILIO_FROM_NUMBER", "").strip()
    msg_sid = os.getenv("TWILIO_MESSAGING_SERVICE_SID", "").strip()
    params: Dict[str, str] = {
        "To": contact_value,
        "Body": f"Your BodhSetu verification code is {otp_code}. Valid for {OTP_TTL_SECONDS // 60} minutes.",
    }
    if msg_sid:
        params["MessagingServiceSid"] = msg_sid
    else:
        params["From"] = from_num
    _twilio_post(
        f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json",
        sid,
        token,
        params,
        "SMS delivery",
    )
    print(f"[OTP] Sent Twilio SMS OTP to {contact_value}")


def _dispatch_sms_fast2sms(contact_value: str, otp_code: str) -> None:
    api_key = os.getenv("FAST2SMS_API_KEY", "").strip()
    route = os.getenv("FAST2SMS_ROUTE", "q").strip() or "q"
    digits = re.sub(r"\D", "", contact_value)
    local_num = digits[-10:] if len(digits) >= 10 else digits
    payload: Dict[str, Any] = {
        "route": route,
        "numbers": local_num,
    }
    if route == "otp":
        payload["variables_values"] = otp_code
    else:
        payload["message"] = f"Your BodhSetu verification code is {otp_code}. Valid for {OTP_TTL_SECONDS // 60} minutes."
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        "https://www.fast2sms.com/dev/bulkV2",
        data=body,
        headers={
            "authorization": api_key,
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            parsed = json.loads(resp.read().decode("utf-8"))
        if not parsed.get("return"):
            raise ValueError(parsed.get("message") or "Fast2SMS rejected the SMS request.")
        print(f"[OTP] Sent Fast2SMS OTP to {local_num}")
    except urllib.error.HTTPError as e:
        err_text = e.read().decode("utf-8", errors="ignore")
        raise ValueError(f"SMS delivery failed via Fast2SMS: {err_text or e}")
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise ValueError(f"Network error contacting Fast2SMS service: {e}")


def _allow_demo_otp() -> bool:
    return os.getenv("ALLOW_DEMO_OTP", "false").strip().lower() in ("1", "true", "yes")


def _new_supabase_auth_client():
    url = os.getenv("SUPABASE_URL", "").strip()
    key = os.getenv("SUPABASE_KEY", "").strip()
    if not url or not key:
        return None
    from supabase import create_client
    return create_client(url, key)


def _format_supabase_auth_error(err: Exception, contact_type: str) -> str:
    msg = str(err).strip()
    lower = msg.lower()
    if "phone signups are disabled" in lower or "unsupported phone provider" in lower:
        return (
            "Phone SMS OTP is disabled on Supabase right now. Enable Authentication -> Providers -> Phone "
            "(with Twilio) in Supabase Dashboard, or set TWILIO_* / FAST2SMS_API_KEY in backend/.env."
        )
    if "rate limit" in lower or "too many requests" in lower or "security purposes" in lower:
        return (
            "Supabase email OTP rate limit reached (default is 2 emails/hour without custom SMTP). "
            "Add Custom SMTP in Supabase Dashboard -> Authentication -> SMTP Settings, or set SMTP_HOST / SMTP_USER / SMTP_PASS in backend/.env."
        )
    if "not authorized" in lower or "email_address_not_authorized" in lower:
        return (
            "Supabase built-in email only sends to team members until Custom SMTP is added. "
            "Configure Custom SMTP in Supabase Dashboard, or set SMTP_HOST / SMTP_USER / SMTP_PASS in backend/.env."
        )
    if "already registered" in lower or "already exists" in lower:
        label = "email" if contact_type == "email" else "phone number"
        return f"An account with this {label} already exists. Please sign in."
    return msg


def _dispatch_local_otp(contact_type: str, contact_value: str, otp_code: str, user_name: str) -> Optional[Tuple[str, Optional[str]]]:
    _reload_env_if_changed()
    provider_override = os.getenv("OTP_PROVIDER", "").strip().lower()
    if provider_override in ("demo", "supabase"):
        return None

    if contact_type == "email":
        if os.getenv("EMAIL_WEBHOOK_URL", "").strip():
            _dispatch_email_webhook(contact_value, otp_code, user_name)
            return "email", None
        if os.getenv("BREVO_API_KEY", "").strip():
            _dispatch_email_brevo(contact_value, otp_code, user_name)
            return "email", None
        if os.getenv("RESEND_API_KEY", "").strip():
            _dispatch_email_resend(contact_value, otp_code, user_name)
            return "email", None
        smtp_host = os.getenv("SMTP_HOST", "").strip()
        smtp_user = os.getenv("SMTP_USER", "").strip()
        smtp_pass = os.getenv("SMTP_PASS", "").strip()
        if smtp_host and smtp_user and smtp_pass:
            if _dispatch_email_smtp(contact_value, otp_code, user_name):
                return "email", None
        return None

    sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    from_num = os.getenv("TWILIO_FROM_NUMBER", "").strip()
    msg_sid = os.getenv("TWILIO_MESSAGING_SERVICE_SID", "").strip()
    if sid and token and (from_num or msg_sid):
        _dispatch_sms_twilio(contact_value, otp_code)
        return "sms", None

    if os.getenv("FAST2SMS_API_KEY", "").strip():
        _dispatch_sms_fast2sms(contact_value, otp_code)
        return "sms", None

    return None

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "").strip()
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
_DB_CLIENT_KEY = SUPABASE_SERVICE_ROLE_KEY or SUPABASE_KEY

supabase_client = None
if SUPABASE_URL and _DB_CLIENT_KEY:
    try:
        from supabase import create_client
        supabase_client = create_client(SUPABASE_URL, _DB_CLIENT_KEY)
        print(f"[SUCCESS] Connected to live Supabase project: {SUPABASE_URL}")
    except Exception as e:
        print(f"[NOTE] Supabase client notice: {e}")

# In-memory and JSON-persisted state
DB_FILE = os.path.join(os.path.dirname(__file__), "data_store.json")

# Sample demo data exclusively for Guest Mode
DEMO_CHILDREN = [
    {
        "id": "child_demo_aarav",
        "parent_id": "guest_user",
        "full_name": "Aarav",
        "dob": "14 / 04 / 2016",
        "class_grade": "3",
        "gender": "Boy",
        "school_name": "Delhi Public School",
        "preferred_language": "English, Hindi",
        "about": "Curious and creative, loves building blocks, spaceships and drawing. Struggling with letter reversal.",
        "avatar_url": "/assets/aarav.png",
        "age": 8,
        "created_at": "2024-01-15T09:00:00"
    },
    {
        "id": "child_demo_anaya",
        "parent_id": "guest_user",
        "full_name": "Anaya",
        "dob": "22 / 08 / 2014",
        "class_grade": "5",
        "gender": "Girl",
        "school_name": "St. Xavier's Academy",
        "preferred_language": "English",
        "about": "Empathetic and thoughtful. Enjoys storytelling and animal facts. Needs support with word problems.",
        "avatar_url": "/assets/anaya.png",
        "age": 10,
        "created_at": "2024-02-10T11:30:00"
    }
]

def _build_demo_area_results(scores: Dict[str, int]) -> Dict[str, Any]:
    results = {}
    for area, score in scores.items():
        lvl = get_result_level(score)
        results[area] = {
            "area": area,
            "title": AREA_META[area]["title"],
            "card_label": AREA_META[area]["card_label"],
            "short_title": AREA_META[area]["short_title"],
            "score": score,
            "max_score": 30,
            "level": lvl["level"],
            "next_step": lvl["next_step"],
            "short_next_step": lvl["short_next_step"],
        }
    return results


DEMO_SCREENINGS = [
    {
        "id": "scr_demo_aarav",
        "child_id": "child_demo_aarav",
        "child_name": "Aarav",
        "test_type": "All-in-One Test",
        "test_date": "10 Jan 2025",
        "test_time": "10:30 AM",
        "created_at": "2025-01-10T10:30:00",
        "assessed_areas": ["dyslexia", "dysgraphia", "dyscalculia"],
        "dyslexia_score": 21,
        "dysgraphia_score": 13,
        "dyscalculia_score": 5,
        "area_results": _build_demo_area_results({"dyslexia": 21, "dysgraphia": 13, "dyscalculia": 5}),
        "details": {
            "child_name": "Aarav",
            "age": 8,
            "class_grade": "3",
            "language_of_instruction": "English, Hindi",
            "date": "10 Jan 2025",
            "respondent_name": "Guest Explorer",
            "respondent_role": "Parent",
            "known_duration": "More than 5 years",
        },
        "signs_noticed": [
            {"id": "dys_1", "number": 1, "area": "dyslexia", "area_title": AREA_META["dyslexia"]["title"], "question": "Reads much more slowly than classmates."},
            {"id": "dys_4", "number": 4, "area": "dyslexia", "area_title": AREA_META["dyslexia"]["title"], "question": "Confuses similar-looking letters or words (b/d, was/saw)."},
            {"id": "dys_12", "number": 12, "area": "dyslexia", "area_title": AREA_META["dyslexia"]["title"], "question": "Understands a story heard aloud far better than one read alone."},
            {"id": "dyg_4", "number": 4, "area": "dysgraphia", "area_title": AREA_META["dysgraphia"]["title"], "question": "Writes letters of uneven size."},
        ],
        "strengths": "Curious, imaginative, remembers stories heard aloud very well, and loves building blocks and drawing.",
        "next_steps": [
            "Reading: Book an assessment with a clinical or educational psychologist.",
            "Writing: Talk to the teacher, give extra support, repeat in 3 months.",
            "Maths: Keep an eye on progress.",
            VISION_HEARING_STEP,
        ],
        "notice": SCREENING_NOTICE,
        "parent_consent": True,
        "score_scale": "points_30",
        "is_demo": True,
        "has_report": True,
        "progress_history": [
            {"date": "10 Jan", "test_type": "All-in-One Test", "dyslexia": 21, "dysgraphia": 13, "dyscalculia": 5}
        ],
        "summary": "Reading: many signs (21/30). We recommend an assessment by a qualified specialist. Writing: some signs (13/30). Talk to the teacher, give extra support, repeat in 3 months. Maths: few signs (5/30). Keep an eye on progress.",
    },
    {
        "id": "scr_demo_anaya",
        "child_id": "child_demo_anaya",
        "child_name": "Anaya",
        "test_type": "All-in-One Test",
        "test_date": "12 Jan 2025",
        "test_time": "11:15 AM",
        "created_at": "2025-01-12T11:15:00",
        "assessed_areas": ["dyslexia", "dysgraphia", "dyscalculia"],
        "dyslexia_score": 7,
        "dysgraphia_score": 11,
        "dyscalculia_score": 19,
        "area_results": _build_demo_area_results({"dyslexia": 7, "dysgraphia": 11, "dyscalculia": 19}),
        "details": {
            "child_name": "Anaya",
            "age": 10,
            "class_grade": "5",
            "language_of_instruction": "English",
            "date": "12 Jan 2025",
            "respondent_name": "Guest Explorer",
            "respondent_role": "Parent",
            "known_duration": "More than 5 years",
        },
        "signs_noticed": [
            {"id": "dyc_7", "number": 7, "area": "dyscalculia", "area_title": AREA_META["dyscalculia"]["title"], "question": "Does not grasp place value (for example, 52 versus 25)."},
            {"id": "dyc_11", "number": 11, "area": "dyscalculia", "area_title": AREA_META["dyscalculia"]["title"], "question": "Struggles to turn a word problem into a sum."},
            {"id": "dyc_15", "number": 15, "area": "dyscalculia", "area_title": AREA_META["dyscalculia"]["title"], "question": "Shows strong worry or avoidance around maths."},
        ],
        "strengths": "Strong storyteller, expressive reader, empathetic with classmates, and loves nature facts.",
        "next_steps": [
            "Reading: Keep an eye on progress.",
            "Writing: Talk to the teacher, give extra support, repeat in 3 months.",
            "Maths: Book an assessment with a clinical or educational psychologist.",
            VISION_HEARING_STEP,
        ],
        "notice": SCREENING_NOTICE,
        "parent_consent": True,
        "score_scale": "points_30",
        "is_demo": True,
        "has_report": True,
        "progress_history": [
            {"date": "12 Jan", "test_type": "All-in-One Test", "dyslexia": 7, "dysgraphia": 11, "dyscalculia": 19}
        ],
        "summary": "Reading: few signs (7/30). Keep an eye on progress. Writing: some signs (11/30). Talk to the teacher, give extra support, repeat in 3 months. Maths: many signs (19/30). We recommend an assessment by a qualified specialist.",
    }
]

DEFAULT_DATA = {
    "users": [],
    "active_user_id": "",
    "user": {
        "id": "",
        "name": "",
        "email": "",
        "role": "Parent",
        "avatar_url": "",
        "phone": "",
        "bio": "",
        "created_at": ""
    },
    "children": [],  # Clean: real users start with 0 children
    "screenings": [],
    "screening_attempts": [],
    "screening_types": [
        {
            "id": "all-in-one",
            "title": "All-in-One Test",
            "description": "Combined 45-question checklist for reading, writing and maths (max 30 points per area).",
            "icon": "Layers",
            "bgColor": "bg-[#EBF7EE]",
            "iconColor": "text-[#2D5A43]"
        },
        {
            "id": "dyslexia",
            "title": "Dyslexia Test",
            "description": "15-question reading and spelling checklist (max 30 points).",
            "icon": "BookOpen",
            "bgColor": "bg-[#EBF5FB]",
            "iconColor": "text-[#2B7A9B]"
        },
        {
            "id": "dysgraphia",
            "title": "Dysgraphia Test",
            "description": "15-question handwriting and written work checklist (max 30 points).",
            "icon": "Pencil",
            "bgColor": "bg-[#FBEBF0]",
            "iconColor": "text-[#9B2B5A]"
        },
        {
            "id": "dyscalculia",
            "title": "Dyscalculia Test",
            "description": "15-question numbers and maths checklist (max 30 points).",
            "icon": "Calculator",
            "bgColor": "bg-[#FCF5E8]",
            "iconColor": "text-[#9B7A2B]"
        }
    ],
    "services": [
        {
            "id": "counselling",
            "name": "Counselling",
            "description": "Emotional and educational guidance.",
            "icon_name": "Heart",
            "bg_color": "bg-[#FCE8EE]",
            "full_description": "Our certified child psychologists and counsellors provide empathetic, supportive sessions to build emotional resilience, self-esteem, and positive learning mindsets.",
            "benefits": [
                "1-on-1 personalized counselling sessions",
                "Emotional self-regulation techniques",
                "Parent-child communication support",
                "Anxiety reduction before exams and tests"
            ]
        },
        {
            "id": "remedial-education",
            "name": "Remedial Education",
            "description": "Specialised learning support for reading, writing and math.",
            "icon_name": "BookOpen",
            "bg_color": "bg-[#E0F2FE]",
            "full_description": "Customized educational interventions led by experienced special educators to bridge skill gaps in phonics, morphology, syntax, and computational fluency.",
            "benefits": [
                "Multisensory Orton-Gillingham based reading plans",
                "Handwriting and fine motor skill remediation",
                "Concrete-Representational-Abstract (CRA) math instruction",
                "Regular individualized progress check-ins"
            ]
        },
        {
            "id": "toolkit",
            "name": "Toolkit",
            "description": "Worksheets, reading cards and home practice resources.",
            "icon_name": "Briefcase",
            "bg_color": "bg-[#FEF3C7]",
            "full_description": "A curated, downloadable repository of printable worksheets, decodable stories, tactile tracing mats, and structured habit trackers designed for home use.",
            "benefits": [
                "Over 250+ print-and-practice exercise sheets",
                "Color-coded phonics decodable cards",
                "Visual daily schedule and routine charts",
                "Dyscalculia number lines and visual ten-frames"
            ]
        },
        {
            "id": "therapy",
            "name": "Therapy",
            "description": "Explore appropriate therapeutic support (e.g., OT, structured intervention).",
            "icon_name": "Leaf",
            "bg_color": "bg-[#DCFCE7]",
            "full_description": "Collaborative clinical therapies including Occupational Therapy (OT), Speech & Language Therapy, and sensory integration to nurture holistic child development.",
            "benefits": [
                "Pediatric Occupational Therapy screenings",
                "Sensory diet & motor planning strategies",
                "Speech clarity & expressive language therapy",
                "School IEP (Individualized Education Program) alignment"
            ]
        }
    ],
    "exercise_games": [
        {
            "id": "game-dyslexia",
            "category": "dyslexia",
            "title": "Dyslexia Games",
            "description": "10 interactive reading, phonics, spelling and story levels.",
            "badge": "10-Level Adventure",
            "icon_name": "BookOpen",
            "color": "bg-[#E6F4EA]"
        },
        {
            "id": "game-dysgraphia",
            "category": "dysgraphia",
            "title": "Dysgraphia Games",
            "description": "10 guided tracing, letter formation and handwriting levels.",
            "badge": "10-Level Handwriting",
            "icon_name": "Pencil",
            "color": "bg-[#E1F5FE]"
        },
        {
            "id": "game-dyscalculia",
            "category": "dyscalculia",
            "title": "Dyscalculia Games",
            "description": "6 number sense, dot flash, number line and quick sums games.",
            "badge": "6-Game Number Sense",
            "icon_name": "Calculator",
            "color": "bg-[#FCE4EC]"
        }
    ],
    "game_progress": {},
    "game_attempts": [],
    "auth_sessions": {},
    "auth_secret": ""
}

def load_data() -> Dict[str, Any]:
    if not os.path.exists(DB_FILE):
        save_data(DEFAULT_DATA)
        return DEFAULT_DATA
    try:
        with open(DB_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            if "users" not in data:
                data["users"] = []
            if "user" not in data:
                data["user"] = DEFAULT_DATA["user"]
            if "children" not in data:
                data["children"] = []
            if "screenings" not in data:
                data["screenings"] = []
            if "screening_attempts" not in data:
                data["screening_attempts"] = []
            if "otp_verifications" not in data:
                data["otp_verifications"] = {}
            if "game_progress" not in data:
                data["game_progress"] = {}
            if "game_attempts" not in data:
                data["game_attempts"] = []
            if "auth_sessions" not in data:
                data["auth_sessions"] = {}
            if "auth_secret" not in data:
                data["auth_secret"] = ""
            return data
    except Exception:
        return DEFAULT_DATA

def save_data(data: Dict[str, Any]):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

class Database:
    @staticmethod
    def get_otp_diagnostics() -> Dict[str, Any]:
        return _get_otp_diagnostics_dict()

    @staticmethod
    def get_user() -> Dict[str, Any]:
        data = load_data()
        return _sanitize_user(data.get("user", DEFAULT_DATA["user"]))

    @staticmethod
    def get_demo_children() -> List[Dict[str, Any]]:
        return DEMO_CHILDREN

    @staticmethod
    def get_demo_screenings() -> List[Dict[str, Any]]:
        return DEMO_SCREENINGS

    @staticmethod
    def _account_exists(data: Dict[str, Any], contact_type: str, contact_value: str) -> bool:
        users = data.get("users", [])
        for u in users:
            if contact_type == "email" and _clean_email(u.get("email")) == contact_value:
                return True
            if contact_type == "phone" and _phones_match(u.get("phone"), contact_value):
                return True

        if supabase_client:
            try:
                if contact_type == "email":
                    res = supabase_client.table("profiles").select("id, email").ilike("email", contact_value).execute()
                    if res.data and len(res.data) > 0:
                        return True
                else:
                    res = supabase_client.table("profiles").select("id, phone").eq("phone", contact_value).execute()
                    if res.data and len(res.data) > 0:
                        return True
                    # Check plus/no-plus variant in Supabase as well
                    alt = contact_value.lstrip("+")
                    if alt != contact_value:
                        alt_res = supabase_client.table("profiles").select("id, phone").eq("phone", alt).execute()
                        if alt_res.data and len(alt_res.data) > 0:
                            return True
            except Exception as e:
                print(f"[NOTE] Supabase account existence check: {e}")

        return False

    @staticmethod
    def _create_verified_user(
        data: Dict[str, Any],
        user_payload: Dict[str, Any],
        is_verified: bool,
        verified_via: str,
    ) -> Dict[str, Any]:
        users = data.setdefault("users", [])
        user_id = str(user_payload.get("supabase_user_id") or uuid.uuid4())
        email = _clean_email(user_payload.get("email"))
        phone = _normalize_phone(user_payload.get("phone"))
        password_hash = user_payload.get("password_hash") or ""
        if not password_hash and user_payload.get("password"):
            password_hash = _hash_password(user_payload["password"])

        new_user = {
            "id": user_id,
            "name": (user_payload.get("name") or "").strip() or "User",
            "email": email,
            "role": user_payload.get("role", "Parent"),
            "avatar_url": user_payload.get("avatar_url", "") or "",
            "phone": phone,
            "bio": user_payload.get("bio", "") or "",
            "password_hash": password_hash,
            "is_verified": is_verified,
            "verified_via": verified_via,
            "created_at": datetime.now().isoformat(),
        }

        if supabase_client:
            try:
                sp_res = supabase_client.table("profiles").insert({
                    "id": user_id,
                    "name": new_user["name"],
                    "email": email or None,
                    "role": new_user["role"],
                    "phone": phone or None,
                    "bio": new_user["bio"],
                    "avatar_url": new_user["avatar_url"],
                    "password_hash": password_hash,
                    "is_verified": is_verified,
                    "verified_via": verified_via,
                }).execute()
                if sp_res.data and len(sp_res.data) > 0 and sp_res.data[0].get("id"):
                    new_user["id"] = str(sp_res.data[0]["id"])
            except Exception as e:
                print(f"[NOTE] Supabase profile sync: {e}")

        users.append(new_user)
        sanitized = _sanitize_user(new_user)
        data["active_user_id"] = new_user["id"]
        data["user"] = sanitized
        save_data(data)
        return sanitized

    @staticmethod
    def request_signup_otp(user_data: Dict[str, Any]) -> Dict[str, Any]:
        data = load_data()
        name = (user_data.get("name") or "").strip()
        if not name:
            raise ValueError("Full name is required.")

        password = user_data.get("password") or ""
        if len(password) < 6:
            raise ValueError("Password must be at least 6 characters.")

        contact_type = (user_data.get("contact_type") or "email").strip().lower()
        if contact_type not in ("email", "phone"):
            raise ValueError("Verification method must be email or phone.")

        email = _clean_email(user_data.get("email"))
        phone = _normalize_phone(user_data.get("phone"))

        if contact_type == "email":
            if not _is_valid_email(email):
                raise ValueError("Please enter a valid email address.")
            contact_value = email
            phone = ""
        else:
            if not _is_valid_phone(phone):
                raise ValueError("Please enter a valid phone number (7 to 15 digits).")
            if not phone.startswith("+"):
                raise ValueError("Please include your country code starting with + (e.g. +91 98765 43210).")
            contact_value = phone
            email = ""

        if Database._account_exists(data, contact_type, contact_value):
            label = "email" if contact_type == "email" else "phone number"
            raise ValueError(f"An account with this {label} already exists. Please sign in.")

        verification_id = str(uuid.uuid4())
        expires_at = (datetime.now(timezone.utc) + timedelta(seconds=OTP_TTL_SECONDS)).isoformat()
        role = user_data.get("role", "Parent") or "Parent"
        pending_user: Dict[str, Any] = {
            "name": name,
            "email": email,
            "phone": phone,
            "role": role,
            "avatar_url": user_data.get("avatar_url", "") or "",
            "bio": user_data.get("bio", "") or "",
            "password_hash": _hash_password(password),
        }

        delivery_provider = "local"
        delivery_mode = ""
        dev_otp: Optional[str] = None
        cooldown_seconds = OTP_RESEND_COOLDOWN_SECONDS
        otp_code = _generate_otp()
        otp_hash = _hash_otp(verification_id, otp_code)

        # 1. Try Twilio Verify (best for India +91 DLT), then direct configured SMTP / SMS / webhook
        if contact_type == "phone" and _is_twilio_verify_configured():
            delivery_provider = "twilio_verify"
            delivery_mode = _dispatch_twilio_verify_send(contact_value)
            otp_hash = "TWILIO_VERIFY_MANAGED"
        elif (local_sent := _dispatch_local_otp(contact_type, contact_value, otp_code, name)) is not None:
            delivery_mode, dev_otp = local_sent
        else:
            # 2. Try Supabase Auth native OTP delivery unless explicitly running offline demo mode
            supa_auth = None if os.getenv("OTP_PROVIDER", "").strip().lower() == "demo" else _new_supabase_auth_client()
            if supa_auth is not None:
                try:
                    signup_payload: Dict[str, Any] = (
                        {"email": contact_value, "password": password, "options": {"data": {"name": name, "role": role}}}
                        if contact_type == "email"
                        else {"phone": contact_value, "password": password, "options": {"data": {"name": name, "role": role}}}
                    )
                    auth_res = supa_auth.auth.sign_up(signup_payload)
                    auth_user = getattr(auth_res, "user", None)
                    auth_session = getattr(auth_res, "session", None)
                    identities = getattr(auth_user, "identities", None) if auth_user else None

                    if auth_user and identities is not None and len(identities) == 0:
                        label = "email" if contact_type == "email" else "phone number"
                        raise ValueError(f"An account with this {label} already exists. Please sign in.")
                    if auth_session is not None:
                        raise ValueError(
                            "Supabase auto-confirmed this account without sending an OTP. "
                            "Turn OFF 'Confirm email / phone autoconfirm' or enable OTP in Supabase Dashboard."
                        )

                    delivery_provider = "supabase_auth"
                    delivery_mode = "supabase_email" if contact_type == "email" else "supabase_sms"
                    otp_hash = "SUPABASE_AUTH_MANAGED"
                    cooldown_seconds = 60
                    if auth_user and getattr(auth_user, "id", None):
                        pending_user["supabase_user_id"] = str(auth_user.id)
                    print(f"[OTP] Requested Supabase Auth OTP ({delivery_mode}) for {contact_value}")
                except ValueError:
                    raise
                except Exception as supa_err:
                    if _allow_demo_otp():
                        print(f"[OTP DEMO FALLBACK] {supa_err} -> Code for {contact_value}: {otp_code}")
                        delivery_mode = "demo"
                        dev_otp = otp_code
                    else:
                        raise ValueError(_format_supabase_auth_error(supa_err, contact_type))
            elif _allow_demo_otp():
                print(f"[OTP DEMO] Code for {contact_value}: {otp_code}")
                delivery_mode = "demo"
                dev_otp = otp_code
            else:
                if contact_type == "email":
                    raise ValueError(
                        "Email OTP sender is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env "
                        "or configure Custom SMTP on Supabase."
                    )
                raise ValueError(
                    "Phone SMS OTP is not configured. Enable Phone provider with Twilio in Supabase Dashboard, "
                    "or set TWILIO_* / FAST2SMS_API_KEY in backend/.env."
                )

        pending_user["delivery_provider"] = delivery_provider
        pending_user["delivery_mode"] = delivery_mode

        otp_store = data.setdefault("otp_verifications", {})
        # Invalidate older unverified sessions for the same contact
        for rec in otp_store.values():
            if rec.get("contact_type") == contact_type and rec.get("contact_value") == contact_value and not rec.get("verified"):
                rec["superseded"] = True

        record = {
            "id": verification_id,
            "contact_type": contact_type,
            "contact_value": contact_value,
            "otp_hash": otp_hash,
            "pending_user": pending_user,
            "attempts": 0,
            "verified": False,
            "superseded": False,
            "expires_at": expires_at,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        otp_store[verification_id] = record
        save_data(data)

        if supabase_client:
            try:
                supabase_client.table("otp_verifications").insert({
                    "id": verification_id,
                    "contact_type": contact_type,
                    "contact_value": contact_value,
                    "otp_hash": otp_hash,
                    "pending_user": pending_user,
                    "attempts": 0,
                    "verified": False,
                    "expires_at": expires_at,
                }).execute()
            except Exception as e:
                print(f"[NOTE] Supabase OTP insert sync: {e}")

        target_label = "email address" if contact_type == "email" else "phone number"
        return {
            "verification_id": verification_id,
            "contact_type": contact_type,
            "contact_value": contact_value,
            "masked_target": _mask_contact(contact_type, contact_value),
            "delivery_mode": delivery_mode,
            "dev_otp": dev_otp,
            "expires_in_seconds": OTP_TTL_SECONDS,
            "resend_cooldown_seconds": cooldown_seconds,
            "message": f"OTP sent to your {target_label}.",
        }

    @staticmethod
    def _get_otp_record(data: Dict[str, Any], verification_id: str) -> Optional[Dict[str, Any]]:
        otp_store = data.setdefault("otp_verifications", {})
        rec = otp_store.get(verification_id)
        if rec:
            return rec
        if supabase_client:
            try:
                res = supabase_client.table("otp_verifications").select("*").eq("id", verification_id).execute()
                if res.data and len(res.data) > 0:
                    rec = res.data[0]
                    otp_store[verification_id] = rec
                    return rec
            except Exception as e:
                print(f"[NOTE] Supabase OTP lookup: {e}")
        return None

    @staticmethod
    def resend_signup_otp(verification_id: str) -> Dict[str, Any]:
        data = load_data()
        rec = Database._get_otp_record(data, verification_id)
        if not rec:
            raise ValueError("Verification session not found. Please start sign up again.")
        if rec.get("verified"):
            raise ValueError("This account has already been verified.")
        if rec.get("superseded"):
            raise ValueError("A newer OTP session exists. Please check your latest code or restart sign up.")

        contact_type = rec["contact_type"]
        contact_value = rec["contact_value"]
        pending_user = rec.get("pending_user") or {}
        user_name = pending_user.get("name", "")
        delivery_provider = pending_user.get("delivery_provider", "local")
        expires_at = (datetime.now(timezone.utc) + timedelta(seconds=OTP_TTL_SECONDS)).isoformat()

        delivery_mode = pending_user.get("delivery_mode", "")
        dev_otp: Optional[str] = None
        cooldown_seconds = OTP_RESEND_COOLDOWN_SECONDS

        if delivery_provider == "twilio_verify":
            delivery_mode = _dispatch_twilio_verify_send(contact_value)
            rec["attempts"] = 0
            rec["expires_at"] = expires_at
            save_data(data)
            if supabase_client:
                try:
                    supabase_client.table("otp_verifications").update({
                        "attempts": 0,
                        "expires_at": expires_at,
                    }).eq("id", verification_id).execute()
                except Exception as e:
                    print(f"[NOTE] Supabase OTP resend sync: {e}")
        elif delivery_provider == "supabase_auth":
            supa_auth = _new_supabase_auth_client()
            if supa_auth is None:
                raise ValueError("Supabase client is not configured.")
            try:
                if contact_type == "email":
                    supa_auth.auth.resend({"type": "signup", "email": contact_value})
                    delivery_mode = "supabase_email"
                else:
                    supa_auth.auth.resend({"type": "sms", "phone": contact_value})
                    delivery_mode = "supabase_sms"
                cooldown_seconds = 60
                rec["attempts"] = 0
                rec["expires_at"] = expires_at
                save_data(data)
                if supabase_client:
                    try:
                        supabase_client.table("otp_verifications").update({
                            "attempts": 0,
                            "expires_at": expires_at,
                        }).eq("id", verification_id).execute()
                    except Exception as e:
                        print(f"[NOTE] Supabase OTP resend sync: {e}")
            except Exception as supa_err:
                raise ValueError(_format_supabase_auth_error(supa_err, contact_type))
        else:
            otp_code = _generate_otp()
            otp_hash = _hash_otp(verification_id, otp_code)
            local_sent = _dispatch_local_otp(contact_type, contact_value, otp_code, user_name)
            if local_sent is not None:
                delivery_mode, dev_otp = local_sent
            elif _allow_demo_otp():
                print(f"[OTP DEMO RESEND] Code for {contact_value}: {otp_code}")
                delivery_mode = "demo"
                dev_otp = otp_code
            else:
                raise ValueError("OTP delivery provider is not configured. Check backend/.env settings.")

            rec["otp_hash"] = otp_hash
            rec["attempts"] = 0
            rec["expires_at"] = expires_at
            save_data(data)

            if supabase_client:
                try:
                    supabase_client.table("otp_verifications").update({
                        "otp_hash": otp_hash,
                        "attempts": 0,
                        "expires_at": expires_at,
                    }).eq("id", verification_id).execute()
                except Exception as e:
                    print(f"[NOTE] Supabase OTP resend sync: {e}")

        target_label = "email address" if contact_type == "email" else "phone number"
        return {
            "verification_id": verification_id,
            "contact_type": contact_type,
            "contact_value": contact_value,
            "masked_target": _mask_contact(contact_type, contact_value),
            "delivery_mode": delivery_mode,
            "dev_otp": dev_otp,
            "expires_in_seconds": OTP_TTL_SECONDS,
            "resend_cooldown_seconds": cooldown_seconds,
            "message": f"New OTP sent to your {target_label}.",
        }

    @staticmethod
    def verify_signup_otp(verification_id: str, otp_code: str) -> Dict[str, Any]:
        data = load_data()
        rec = Database._get_otp_record(data, verification_id)
        if not rec:
            raise ValueError("Verification session not found. Please start sign up again.")
        if rec.get("verified"):
            raise ValueError("This OTP has already been used.")
        if rec.get("superseded"):
            raise ValueError("This OTP session was replaced by a newer request.")

        attempts = int(rec.get("attempts") or 0)
        if attempts >= OTP_MAX_ATTEMPTS:
            raise ValueError("Too many incorrect attempts. Please tap Resend OTP for a new code.")

        expires_raw = rec.get("expires_at")
        if expires_raw:
            exp_dt = datetime.fromisoformat(str(expires_raw).replace("Z", "+00:00"))
            if exp_dt.tzinfo is None:
                exp_dt = exp_dt.replace(tzinfo=timezone.utc)
            if datetime.now(timezone.utc) > exp_dt:
                raise ValueError("OTP has expired. Please tap Resend OTP to receive a new code.")

        contact_type = rec["contact_type"]
        contact_value = rec["contact_value"]
        pending_user = rec.get("pending_user") or {}
        delivery_provider = pending_user.get("delivery_provider", "local")

        clean_code = re.sub(r"\s+", "", otp_code or "")
        if delivery_provider in ("supabase_auth", "twilio_verify"):
            if not re.match(r"^\d{4,10}$", clean_code):
                raise ValueError("Please enter the verification OTP code (6 digits).")
        elif not re.match(r"^\d{6}$", clean_code):
            raise ValueError("Please enter the 6-digit OTP code.")

        if delivery_provider == "twilio_verify":
            approved = _check_twilio_verify_code(contact_value, clean_code)
            if not approved:
                new_attempts = attempts + 1
                rec["attempts"] = new_attempts
                save_data(data)
                if supabase_client:
                    try:
                        supabase_client.table("otp_verifications").update({
                            "attempts": new_attempts,
                        }).eq("id", verification_id).execute()
                    except Exception:
                        pass
                remaining = max(0, OTP_MAX_ATTEMPTS - new_attempts)
                if remaining == 0:
                    raise ValueError("Invalid OTP code. Maximum attempts reached — please tap Resend OTP.")
                raise ValueError(f"Invalid or expired OTP code. {remaining} attempt{'s' if remaining != 1 else ''} remaining.")
        elif delivery_provider == "supabase_auth":
            supa_auth = _new_supabase_auth_client()
            if supa_auth is None:
                raise ValueError("Supabase client is not configured.")
            try:
                verify_payload: Dict[str, Any] = (
                    {"email": contact_value, "token": clean_code, "type": "signup"}
                    if contact_type == "email"
                    else {"phone": contact_value, "token": clean_code, "type": "sms"}
                )
                auth_res = supa_auth.auth.verify_otp(verify_payload)
                auth_user = getattr(auth_res, "user", None)
                if auth_user and getattr(auth_user, "id", None):
                    pending_user["supabase_user_id"] = str(auth_user.id)
            except Exception as supa_err:
                new_attempts = attempts + 1
                rec["attempts"] = new_attempts
                save_data(data)
                if supabase_client:
                    try:
                        supabase_client.table("otp_verifications").update({
                            "attempts": new_attempts,
                        }).eq("id", verification_id).execute()
                    except Exception:
                        pass
                raise ValueError(
                    f"Invalid or expired OTP code ({supa_err}). Check the 6-digit code in your "
                    f"{'email' if contact_type == 'email' else 'SMS'} or tap Resend OTP."
                )
        else:
            expected_hash = rec.get("otp_hash", "")
            actual_hash = _hash_otp(verification_id, clean_code)
            if not hmac.compare_digest(actual_hash, expected_hash):
                new_attempts = attempts + 1
                rec["attempts"] = new_attempts
                save_data(data)
                if supabase_client:
                    try:
                        supabase_client.table("otp_verifications").update({
                            "attempts": new_attempts,
                        }).eq("id", verification_id).execute()
                    except Exception as e:
                        print(f"[NOTE] Supabase OTP attempts sync: {e}")
                remaining = max(0, OTP_MAX_ATTEMPTS - new_attempts)
                if remaining == 0:
                    raise ValueError("Invalid OTP code. Maximum attempts reached — please request a new OTP.")
                raise ValueError(f"Invalid OTP code. {remaining} attempt{'s' if remaining != 1 else ''} remaining.")

        contact_type = rec["contact_type"]
        contact_value = rec["contact_value"]
        if Database._account_exists(data, contact_type, contact_value):
            label = "email" if contact_type == "email" else "phone number"
            raise ValueError(f"An account with this {label} already exists. Please sign in.")

        created_user = Database._create_verified_user(
            data,
            pending_user,
            is_verified=True,
            verified_via=contact_type,
        )

        rec["verified"] = True
        save_data(data)
        if supabase_client:
            try:
                supabase_client.table("otp_verifications").update({
                    "verified": True,
                }).eq("id", verification_id).execute()
            except Exception as e:
                print(f"[NOTE] Supabase OTP verified sync: {e}")

        return created_user

    @staticmethod
    def sign_up(user_data: Dict[str, Any]) -> Dict[str, Any]:
        data = load_data()
        email = _clean_email(user_data.get("email"))
        phone = _normalize_phone(user_data.get("phone"))
        if not email and not phone:
            raise ValueError("Email address or phone number is required.")

        if email and Database._account_exists(data, "email", email):
            raise ValueError("An account with this email already exists. Please sign in.")
        if phone and Database._account_exists(data, "phone", phone):
            raise ValueError("An account with this phone number already exists. Please sign in.")

        verified_via = "google" if user_data.get("password") == "GoogleOAuthUser" else ("email" if email else "phone")
        return Database._create_verified_user(
            data,
            user_data,
            is_verified=True,
            verified_via=verified_via,
        )

    @staticmethod
    def sign_in(email: str, password: Optional[str] = None, phone: Optional[str] = None) -> Optional[Dict[str, Any]]:
        data = load_data()
        raw_identifier = (email or phone or "").strip()
        if not raw_identifier:
            return None

        is_email_login = "@" in raw_identifier
        clean_email = _clean_email(raw_identifier) if is_email_login else ""
        clean_phone = _normalize_phone(raw_identifier) if not is_email_login else ""

        def _password_ok(user_rec: Dict[str, Any]) -> bool:
            stored_hash = user_rec.get("password_hash") or ""
            legacy_pw = user_rec.get("password") or ""
            if stored_hash:
                if not password:
                    return False
                return _verify_password(password, stored_hash)
            if legacy_pw:
                return bool(password is not None and hmac.compare_digest(password, legacy_pw))
            return True

        clean_name = raw_identifier.lower()
        users = data.setdefault("users", [])
        for u in users:
            matched_contact = (
                (is_email_login and _clean_email(u.get("email")) == clean_email)
                or (not is_email_login and _phones_match(u.get("phone"), clean_phone))
                or (not is_email_login and (u.get("name") or "").strip().lower() == clean_name)
            )
            if matched_contact:
                if not _password_ok(u):
                    return None
                sanitized = _sanitize_user(u)
                data["active_user_id"] = u["id"]
                data["user"] = sanitized
                save_data(data)
                return sanitized

        # Check Supabase
        if supabase_client:
            try:
                sp_user = None
                if is_email_login:
                    res = supabase_client.table("profiles").select("*").ilike("email", clean_email).execute()
                    if res.data and len(res.data) > 0:
                        sp_user = res.data[0]
                else:
                    res = supabase_client.table("profiles").select("*").eq("phone", clean_phone).execute()
                    if res.data and len(res.data) > 0:
                        sp_user = res.data[0]
                    else:
                        alt = clean_phone.lstrip("+")
                        if alt != clean_phone:
                            alt_res = supabase_client.table("profiles").select("*").eq("phone", alt).execute()
                            if alt_res.data and len(alt_res.data) > 0:
                                sp_user = alt_res.data[0]
                        if not sp_user:
                            name_res = supabase_client.table("profiles").select("*").ilike("name", raw_identifier).execute()
                            if name_res.data and len(name_res.data) > 0:
                                sp_user = name_res.data[0]

                if sp_user:
                    if not _password_ok(sp_user):
                        return None
                    matched = {
                        "id": sp_user.get("id"),
                        "name": sp_user.get("name"),
                        "email": sp_user.get("email") or "",
                        "role": sp_user.get("role", "Parent"),
                        "avatar_url": sp_user.get("avatar_url", "") or "",
                        "phone": sp_user.get("phone", "") or "",
                        "bio": sp_user.get("bio", "") or "",
                        "password_hash": sp_user.get("password_hash") or "",
                        "is_verified": bool(sp_user.get("is_verified", True)),
                        "verified_via": sp_user.get("verified_via") or ("email" if is_email_login else "phone"),
                        "created_at": sp_user.get("created_at"),
                    }
                    sanitized = _sanitize_user(matched)
                    data["active_user_id"] = matched["id"]
                    data["user"] = sanitized
                    users.append(matched)
                    save_data(data)
                    return sanitized
            except Exception as e:
                print(f"[NOTE] Supabase sign-in lookup: {e}")

        # Fallback: verify directly against Supabase Auth (in case user signed up via Supabase Auth elsewhere)
        if password:
            supa_auth = _new_supabase_auth_client()
            if supa_auth is not None:
                try:
                    auth_creds: Dict[str, Any] = (
                        {"email": clean_email, "password": password}
                        if is_email_login
                        else {"phone": clean_phone, "password": password}
                    )
                    auth_res = supa_auth.auth.sign_in_with_password(auth_creds)
                    auth_user = getattr(auth_res, "user", None)
                    if auth_user:
                        meta = getattr(auth_user, "user_metadata", None) or {}
                        matched = {
                            "id": str(getattr(auth_user, "id", uuid.uuid4())),
                            "name": meta.get("name") or "User",
                            "email": clean_email or getattr(auth_user, "email", "") or "",
                            "role": meta.get("role") or "Parent",
                            "avatar_url": "",
                            "phone": clean_phone or getattr(auth_user, "phone", "") or "",
                            "bio": "",
                            "password_hash": _hash_password(password),
                            "is_verified": True,
                            "verified_via": "email" if is_email_login else "phone",
                            "created_at": datetime.now().isoformat(),
                        }
                        sanitized = _sanitize_user(matched)
                        data["active_user_id"] = matched["id"]
                        data["user"] = sanitized
                        users.append(matched)
                        save_data(data)
                        return sanitized
                except Exception:
                    pass

        return None

    @staticmethod
    def update_user(updates: Dict[str, Any], target_user_id: Optional[str] = None) -> Dict[str, Any]:
        data = load_data()
        users = data.setdefault("users", [])
        current_user = (
            Database._find_user_record_by_id(data, target_user_id)
            if target_user_id
            else data.get("user", DEFAULT_DATA["user"])
        ) or data.get("user", DEFAULT_DATA["user"])
        user_id = current_user.get("id")

        new_email = updates.get("email")
        if new_email:
            new_email_clean = _clean_email(new_email)
            for u in users:
                if u.get("id") != user_id and _clean_email(u.get("email")) == new_email_clean:
                    raise ValueError("This email is already in use by another account.")
            updates["email"] = new_email_clean

        new_phone = updates.get("phone")
        if new_phone:
            new_phone_clean = _normalize_phone(new_phone)
            for u in users:
                if u.get("id") != user_id and _phones_match(u.get("phone"), new_phone_clean):
                    raise ValueError("This phone number is already in use by another account.")
            updates["phone"] = new_phone_clean

        for idx, u in enumerate(users):
            if u.get("id") == user_id or (current_user.get("email") and _clean_email(u.get("email")) == _clean_email(current_user.get("email"))):
                users[idx].update(updates)
                break

        current_user.update(updates)
        data["user"] = current_user
        save_data(data)

        # Sync to Supabase
        if supabase_client:
            try:
                payload = {k: v for k, v in updates.items() if k in ["name", "email", "role", "phone", "bio", "avatar_url"]}
                if payload:
                    if Database._is_valid_uuid(user_id):
                        supabase_client.table("profiles").update(payload).eq("id", user_id).execute()
                    elif current_user.get("email"):
                        supabase_client.table("profiles").update(payload).eq("email", current_user["email"]).execute()
                    elif current_user.get("phone"):
                        supabase_client.table("profiles").update(payload).eq("phone", current_user["phone"]).execute()
            except Exception as e:
                print(f"[NOTE] Supabase profile update sync: {e}")

        return _sanitize_user(current_user)

    @staticmethod
    def list_children(parent_id: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Returns children belonging specifically to the logged-in parent/user.
        Real users start with 0 children until they add one.
        """
        data = load_data()
        active_id = parent_id or data.get("active_user_id") or data.get("user", {}).get("id")

        # Pull from Supabase if connected
        if supabase_client and active_id:
            try:
                res = supabase_client.table("children").select("*").eq("parent_id", active_id).execute()
                if res.data is not None:
                    return res.data
            except Exception as e:
                print(f"[NOTE] Supabase user children fetch: {e}")

        all_children = data.get("children", [])
        if active_id:
            user_children = [c for c in all_children if c.get("parent_id") == active_id]
            return user_children
        return all_children

    @staticmethod
    def get_child(child_id: str) -> Optional[Dict[str, Any]]:
        data = load_data()
        # Search all children including demo children
        pool = data.get("children", []) + DEMO_CHILDREN
        for c in pool:
            if c["id"] == child_id or c["full_name"].lower() == child_id.lower():
                return c
        return None

    @staticmethod
    def create_child(child_data: Dict[str, Any], parent_id: Optional[str] = None) -> Dict[str, Any]:
        data = load_data()
        active_id = parent_id or data.get("active_user_id") or data.get("user", {}).get("id") or "usr_aaditya_1"

        age = 8
        try:
            if "dob" in child_data and "/" in child_data["dob"]:
                parts = [p.strip() for p in child_data["dob"].split("/")]
                if len(parts) == 3:
                    birth_year = int(parts[2])
                    age = max(1, 2025 - birth_year)
        except Exception:
            pass

        gender = child_data.get("gender") or "Boy"
        if gender.lower() in ["girl", "female"]:
            default_avatar = "/assets/anaya.png"
        else:
            default_avatar = "/assets/aarav.png"

        given_avatar = child_data.get("avatar_url")
        if not given_avatar or (given_avatar == "/assets/aarav.png" and gender.lower() in ["girl", "female"]):
            assigned_avatar = default_avatar
        else:
            assigned_avatar = given_avatar

        new_child = {
            "id": f"child_{int(datetime.now().timestamp())}_{len(data.get('children', [])) + 1}",
            "parent_id": active_id,
            "full_name": child_data.get("full_name", "Child"),
            "dob": child_data.get("dob", ""),
            "class_grade": child_data.get("class_grade", "3"),
            "gender": gender,
            "school_name": child_data.get("school_name", ""),
            "preferred_language": child_data.get("preferred_language", "English"),
            "about": child_data.get("about", ""),
            "avatar_url": assigned_avatar,
            "age": age,
            "created_at": datetime.now().isoformat()
        }
        data.setdefault("children", []).append(new_child)
        save_data(data)

        # Sync to Supabase
        if supabase_client:
            try:
                # Check if parent exists in Supabase before attaching foreign key
                p_check = supabase_client.table("profiles").select("id").eq("id", active_id).execute()
                sp_parent_id = active_id if (p_check.data and len(p_check.data) > 0) else None

                supabase_client.table("children").insert({
                    "parent_id": sp_parent_id,
                    "full_name": new_child["full_name"],
                    "dob": new_child["dob"],
                    "class_grade": new_child["class_grade"],
                    "gender": new_child["gender"],
                    "school_name": new_child["school_name"],
                    "preferred_language": new_child["preferred_language"],
                    "about": new_child["about"],
                    "avatar_url": new_child["avatar_url"],
                    "age": new_child["age"]
                }).execute()
            except Exception as e:
                print(f"[NOTE] Supabase child sync: {e}")

        return new_child

    @staticmethod
    def update_child(child_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        data = load_data()
        for idx, c in enumerate(data.get("children", [])):
            if c["id"] == child_id or c["full_name"].lower() == child_id.lower():
                clean_updates = {k: v for k, v in updates.items() if v is not None}
                # If gender is changed and avatar not explicitly provided, update default avatar
                if "gender" in clean_updates and not clean_updates.get("avatar_url"):
                    g = clean_updates["gender"].lower()
                    clean_updates["avatar_url"] = "/assets/anaya.png" if g in ["girl", "female"] else "/assets/aarav.png"

                data["children"][idx].update(clean_updates)
                save_data(data)

                # Sync update to Supabase
                if supabase_client:
                    try:
                        sp_payload = {k: v for k, v in clean_updates.items() if k in [
                            "full_name", "dob", "class_grade", "gender", "school_name", "preferred_language", "about", "avatar_url"
                        ]}
                        supabase_client.table("children").update(sp_payload).eq("full_name", c["full_name"]).execute()
                    except Exception as e:
                        print(f"[NOTE] Supabase child update sync: {e}")

                return data["children"][idx]
        return None

    @staticmethod
    def delete_child(child_id: str) -> bool:
        data = load_data()
        orig_len = len(data.get("children", []))
        target_ids = {
            c["id"]
            for c in data.get("children", [])
            if c["id"] == child_id or c["full_name"].lower() == child_id.lower()
        }
        data["children"] = [
            c for c in data.get("children", [])
            if c["id"] != child_id and c["full_name"].lower() != child_id.lower()
        ]
        if len(data["children"]) < orig_len:
            data["screening_attempts"] = [
                a for a in data.get("screening_attempts", [])
                if a.get("child_id") not in target_ids and a.get("child_id") != child_id
            ]
            data["screenings"] = [
                s for s in data.get("screenings", [])
                if s.get("child_id") not in target_ids and s.get("child_id") != child_id
            ]
            save_data(data)
            return True
        return False

    @staticmethod
    def get_screening_types() -> List[Dict[str, Any]]:
        data = load_data()
        return data.get("screening_types", DEFAULT_DATA["screening_types"])

    @staticmethod
    def _is_valid_uuid(value: str) -> bool:
        try:
            uuid.UUID(str(value))
            return True
        except Exception:
            return False

    @staticmethod
    def _build_progress_history(attempts: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        chronological = sorted(attempts, key=lambda a: a.get("created_at", ""))
        history = []
        for idx, item in enumerate(chronological, start=1):
            label = item.get("test_date_short") or item.get("test_date") or f"Test {idx}"
            if len(chronological) > 1:
                label = f"{label} #{idx}"
            history.append({
                "date": label,
                "test_type": item.get("test_type", ""),
                "dyslexia": item.get("dyslexia_score"),
                "dysgraphia": item.get("dysgraphia_score"),
                "dyscalculia": item.get("dyscalculia_score"),
            })
        return history

    @staticmethod
    def get_screening_history(child_id: str) -> List[Dict[str, Any]]:
        data = load_data()
        attempts = [
            a for a in data.get("screening_attempts", [])
            if a.get("child_id") == child_id
        ]

        if not attempts and supabase_client and Database._is_valid_uuid(child_id):
            try:
                res = (
                    supabase_client.table("screenings")
                    .select("*")
                    .eq("child_id", child_id)
                    .order("created_at", desc=True)
                    .execute()
                )
                if res.data:
                    for row in res.data:
                        meta = row.get("progress_history")
                        if isinstance(meta, dict) and meta.get("score_scale") == "points_30":
                            attempts.append(meta)
            except Exception as e:
                print(f"[NOTE] Supabase screening history fetch: {e}")

        return sorted(attempts, key=lambda a: a.get("created_at", ""), reverse=True)

    @staticmethod
    def get_screening_report(child_id: str) -> Dict[str, Any]:
        attempts = Database.get_screening_history(child_id)
        if attempts:
            latest = dict(attempts[0])
            latest["has_report"] = True
            latest["attempts"] = attempts
            latest["progress_history"] = Database._build_progress_history(attempts)
            return latest

        for r in DEMO_SCREENINGS:
            if r["child_id"] == child_id or r["child_name"].lower() == child_id.lower():
                demo_copy = dict(r)
                demo_copy["has_report"] = True
                demo_copy["attempts"] = [r]
                return demo_copy

        child = Database.get_child(child_id)
        return {
            "has_report": False,
            "child_id": child["id"] if child else child_id,
            "child_name": child["full_name"] if child else "Learner",
            "attempts": [],
            "progress_history": [],
        }

    @staticmethod
    def add_screening_result(
        child_id: str,
        test_type: str,
        answers: Dict[str, Any],
        details: Optional[Dict[str, Any]] = None,
        strengths: str = "",
        parent_consent: bool = True,
    ) -> Dict[str, Any]:
        data = load_data()
        child = Database.get_child(child_id)
        evaluated = evaluate_screening(
            test_type=test_type,
            answers=answers,
            child=child,
            details=details,
            strengths=strengths,
            parent_consent=parent_consent,
        )

        now = datetime.now()
        existing_attempts = data.setdefault("screening_attempts", [])
        attempt_id = f"scr_{child_id}_{int(now.timestamp() * 1000)}_{len(existing_attempts) + 1}"
        child_name = evaluated["details"]["child_name"]

        new_attempt = {
            "id": attempt_id,
            "child_id": child_id,
            "child_name": child_name,
            "test_type": test_type,
            "test_date": now.strftime("%d %b %Y"),
            "test_date_short": now.strftime("%d %b"),
            "test_time": now.strftime("%I:%M %p"),
            "created_at": now.isoformat(),
            "has_report": True,
            **evaluated,
        }

        existing_attempts.append(new_attempt)

        # Keep legacy screenings list updated with the child's latest summary
        screenings = data.setdefault("screenings", [])
        screenings[:] = [s for s in screenings if s.get("child_id") != child_id]
        screenings.append({
            "id": attempt_id,
            "child_id": child_id,
            "child_name": child_name,
            "test_type": test_type,
            "test_date": new_attempt["test_date"],
            "dyslexia_score": new_attempt["dyslexia_score"],
            "dysgraphia_score": new_attempt["dysgraphia_score"],
            "dyscalculia_score": new_attempt["dyscalculia_score"],
            "summary": new_attempt["summary"],
            "score_scale": "points_30",
        })
        save_data(data)

        if supabase_client and Database._is_valid_uuid(child_id):
            try:
                supabase_client.table("screenings").insert({
                    "child_id": child_id,
                    "test_type": test_type,
                    "test_date": new_attempt["test_date"],
                    "dyslexia_score": new_attempt["dyslexia_score"] or 0,
                    "dysgraphia_score": new_attempt["dysgraphia_score"] or 0,
                    "dyscalculia_score": new_attempt["dyscalculia_score"] or 0,
                    "progress_history": new_attempt,
                    "summary": new_attempt["summary"],
                }).execute()
            except Exception as e:
                print(f"[NOTE] Supabase screening insert: {e}")

        child_attempts = Database.get_screening_history(child_id)
        response = dict(new_attempt)
        response["attempts"] = child_attempts
        response["progress_history"] = Database._build_progress_history(child_attempts)
        return response

    @staticmethod
    def delete_screening_attempt(attempt_id: str) -> bool:
        data = load_data()
        attempts = data.get("screening_attempts", [])
        target = next((a for a in attempts if a.get("id") == attempt_id), None)
        if not target:
            return False

        child_id = target.get("child_id")
        data["screening_attempts"] = [a for a in attempts if a.get("id") != attempt_id]

        remaining_for_child = sorted(
            [a for a in data["screening_attempts"] if a.get("child_id") == child_id],
            key=lambda a: a.get("created_at", ""),
            reverse=True,
        )
        data["screenings"] = [
            s for s in data.get("screenings", []) if s.get("child_id") != child_id
        ]
        if remaining_for_child:
            latest = remaining_for_child[0]
            data["screenings"].append({
                "id": latest["id"],
                "child_id": child_id,
                "child_name": latest.get("child_name", "Learner"),
                "test_type": latest.get("test_type", "All-in-One Test"),
                "test_date": latest.get("test_date", ""),
                "dyslexia_score": latest.get("dyslexia_score"),
                "dysgraphia_score": latest.get("dysgraphia_score"),
                "dyscalculia_score": latest.get("dyscalculia_score"),
                "summary": latest.get("summary", ""),
                "score_scale": "points_30",
            })
        save_data(data)
        return True

    @staticmethod
    def delete_child_screenings(child_id: str) -> int:
        data = load_data()
        attempts = data.get("screening_attempts", [])
        remaining = [a for a in attempts if a.get("child_id") != child_id]
        removed = len(attempts) - len(remaining)
        data["screening_attempts"] = remaining
        data["screenings"] = [
            s for s in data.get("screenings", []) if s.get("child_id") != child_id
        ]
        save_data(data)

        if supabase_client and Database._is_valid_uuid(child_id):
            try:
                supabase_client.table("screenings").delete().eq("child_id", child_id).execute()
            except Exception as e:
                print(f"[NOTE] Supabase screening delete: {e}")

        return removed

    @staticmethod
    def get_services() -> List[Dict[str, Any]]:
        data = load_data()
        return data.get("services", DEFAULT_DATA["services"])

    @staticmethod
    def get_exercise_games() -> List[Dict[str, Any]]:
        data = load_data()
        return data.get("exercise_games", DEFAULT_DATA["exercise_games"])

    # --- GAMES PROGRESS & SCORE HISTORY ---
    @staticmethod
    def _validate_game_module(module: str) -> str:
        clean = (module or "").strip().lower()
        if clean not in ("dyslexia", "dysgraphia", "dyscalculia"):
            raise ValueError("Game module must be dyslexia, dysgraphia, or dyscalculia.")
        return clean

    @staticmethod
    def _resolve_game_scope(
        data: Dict[str, Any],
        explicit_user_id: Optional[str] = None,
        explicit_child_id: Optional[str] = None,
    ) -> Tuple[str, str]:
        uid = (explicit_user_id or "").strip()
        if not uid or uid == "usr_default":
            uid = (
                (data.get("active_user_id") or "").strip()
                or (data.get("user", {}).get("id") or "").strip()
                or "guest_user"
            )
        cid = (explicit_child_id or "").strip()
        return uid, cid

    @staticmethod
    def _game_progress_key(uid: str, cid: str, module: str) -> str:
        return f"{uid}::{cid}::{module}"

    @staticmethod
    def _extract_module_metrics(module: str, progress_data: Dict[str, Any]) -> Tuple[int, int, int, int]:
        bucket_name = "games" if module == "dyscalculia" else "levels"
        entries = list((progress_data.get(bucket_name) or {}).values())
        completed_count = sum(1 for item in entries if item.get("completed"))
        total_stars = sum(int(item.get("stars") or 0) for item in entries)
        total_points = int(progress_data.get("totalPoints") or 0)
        attempted = [item for item in entries if int(item.get("attempts") or 0) > 0]
        best_avg = (
            round(sum(int(item.get("bestScore") or 0) for item in attempted) / len(attempted))
            if attempted
            else 0
        )
        return total_points, total_stars, completed_count, best_avg

    @staticmethod
    def _fetch_module_attempts(
        data: Dict[str, Any],
        uid: str,
        cid: str,
        module: Optional[str] = None,
        level_or_game_id: Optional[str] = None,
        limit: int = 50,
    ) -> List[Dict[str, Any]]:
        if supabase_client:
            try:
                query = supabase_client.table("game_attempts").select("*").eq("user_id", uid)
                if cid:
                    query = query.eq("child_id", cid)
                if module:
                    query = query.eq("module", module)
                if level_or_game_id:
                    query = query.eq("level_or_game_id", str(level_or_game_id))
                res = query.order("played_at", desc=True).limit(limit).execute()
                if res.data is not None:
                    return res.data
            except Exception as e:
                print(f"[NOTE] Supabase game_attempts fetch: {e}")

        local_attempts = [
            a for a in data.get("game_attempts", [])
            if a.get("user_id") == uid
            and (not cid or (a.get("child_id") or "") == cid)
            and (not module or a.get("module") == module)
            and (not level_or_game_id or str(a.get("level_or_game_id")) == str(level_or_game_id))
        ]
        local_attempts.sort(key=lambda a: a.get("played_at", ""), reverse=True)
        return local_attempts[:limit]

    @staticmethod
    def _build_score_lookup(attempts: List[Dict[str, Any]]) -> Dict[str, Any]:
        grouped: Dict[str, List[Dict[str, Any]]] = {}
        for att in attempts:
            key = str(att.get("level_or_game_id") or "")
            if not key:
                continue
            grouped.setdefault(key, []).append(att)

        lookup: Dict[str, Any] = {}
        for key, items in grouped.items():
            scores = [int(i.get("score") or 0) for i in items]
            lookup[key] = {
                "last_score": scores[0] if len(scores) >= 1 else None,
                "previous_score": scores[1] if len(scores) >= 2 else None,
                "best_score": max(scores) if scores else 0,
                "attempts_count": len(items),
                "last_played_at": items[0].get("played_at") if items else None,
                "recent_scores": [
                    {
                        "id": i.get("id"),
                        "score": int(i.get("score") or 0),
                        "stars": int(i.get("stars") or 0),
                        "medal": i.get("medal") or "",
                        "played_at": i.get("played_at"),
                    }
                    for i in items[:5]
                ],
            }
        return lookup

    @staticmethod
    def get_game_progress(
        module: str,
        user_id: Optional[str] = None,
        child_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        clean_module = Database._validate_game_module(module)
        data = load_data()
        uid, cid = Database._resolve_game_scope(data, user_id, child_id)
        key = Database._game_progress_key(uid, cid, clean_module)

        progress_data = (data.get("game_progress") or {}).get(key)
        if supabase_client:
            try:
                res = (
                    supabase_client.table("game_progress")
                    .select("*")
                    .eq("user_id", uid)
                    .eq("child_id", cid)
                    .eq("module", clean_module)
                    .limit(1)
                    .execute()
                )
                if res.data and len(res.data) > 0:
                    sp_prog = res.data[0].get("progress_data")
                    if isinstance(sp_prog, dict) and sp_prog:
                        progress_data = sp_prog
                        data.setdefault("game_progress", {})[key] = sp_prog
                        save_data(data)
            except Exception as e:
                print(f"[NOTE] Supabase game_progress fetch: {e}")

        attempts = Database._fetch_module_attempts(data, uid, cid, clean_module, limit=60)
        return {
            "module": clean_module,
            "user_id": uid,
            "child_id": cid,
            "progress_data": progress_data,
            "attempts": attempts,
            "score_lookup": Database._build_score_lookup(attempts),
        }

    @staticmethod
    def save_game_progress(
        module: str,
        progress_data: Dict[str, Any],
        user_id: Optional[str] = None,
        child_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        clean_module = Database._validate_game_module(module)
        data = load_data()
        uid, cid = Database._resolve_game_scope(data, user_id, child_id)
        key = Database._game_progress_key(uid, cid, clean_module)

        payload_copy = dict(progress_data or {})
        payload_copy["lastUpdated"] = datetime.now(timezone.utc).isoformat()
        data.setdefault("game_progress", {})[key] = payload_copy
        save_data(data)

        total_points, total_stars, completed_count, _ = Database._extract_module_metrics(
            clean_module, payload_copy
        )
        if supabase_client:
            try:
                supabase_client.table("game_progress").upsert(
                    {
                        "user_id": uid,
                        "child_id": cid,
                        "module": clean_module,
                        "progress_data": payload_copy,
                        "total_points": total_points,
                        "total_stars": total_stars,
                        "completed_count": completed_count,
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    },
                    on_conflict="user_id,child_id,module",
                ).execute()
            except Exception as e:
                print(f"[NOTE] Supabase game_progress upsert: {e}")

        return {
            "module": clean_module,
            "user_id": uid,
            "child_id": cid,
            "progress_data": payload_copy,
        }

    @staticmethod
    def record_game_attempt(payload: Dict[str, Any]) -> Dict[str, Any]:
        clean_module = Database._validate_game_module(payload.get("module", ""))
        data = load_data()
        uid, cid = Database._resolve_game_scope(
            data, payload.get("user_id"), payload.get("child_id")
        )
        level_or_game_id = str(payload.get("level_or_game_id") or "").strip()
        if not level_or_game_id:
            raise ValueError("level_or_game_id is required.")

        prior = Database._fetch_module_attempts(
            data, uid, cid, clean_module, level_or_game_id=level_or_game_id, limit=5
        )
        previous_score = int(prior[0].get("score") or 0) if prior else None

        score = max(0, min(100, int(payload.get("score") or 0)))
        attempt_row = {
            "id": str(uuid.uuid4()),
            "user_id": uid,
            "child_id": cid,
            "module": clean_module,
            "level_or_game_id": level_or_game_id,
            "game_title": (payload.get("game_title") or "").strip() or f"{clean_module.title()} {level_or_game_id}",
            "score": score,
            "correct_count": int(payload.get("correct_count") or 0),
            "total_questions": int(payload.get("total_questions") or 0),
            "stars": int(payload.get("stars") or 0),
            "medal": payload.get("medal") or "",
            "difficulty": payload.get("difficulty") or "easy",
            "avg_seconds": payload.get("avg_seconds"),
            "earned_points": int(payload.get("earned_points") or 0),
            "coins_earned": int(payload.get("coins_earned") or 0),
            "played_at": datetime.now(timezone.utc).isoformat(),
        }

        data.setdefault("game_attempts", []).insert(0, attempt_row)

        progress_data = payload.get("progress_data")
        key = Database._game_progress_key(uid, cid, clean_module)
        if not isinstance(progress_data, dict):
            existing = dict((data.get("game_progress") or {}).get(key) or {})
            bucket_name = "games" if clean_module == "dyscalculia" else "levels"
            bucket = dict(existing.get(bucket_name) or {})
            prev_entry = dict(bucket.get(level_or_game_id) or {})
            prev_entry["unlocked"] = True
            prev_entry["completed"] = bool(prev_entry.get("completed")) or score >= 70
            prev_entry["bestScore"] = max(int(prev_entry.get("bestScore") or 0), score)
            prev_entry["previousScore"] = prev_entry.get("lastScore") if prev_entry.get("attempts", 0) > 0 else previous_score
            prev_entry["lastScore"] = score
            prev_entry["stars"] = max(int(prev_entry.get("stars") or 0), attempt_row["stars"])
            prev_entry["attempts"] = int(prev_entry.get("attempts") or 0) + 1
            if attempt_row["medal"]:
                medal_order = {"": 0, "bronze": 1, "silver": 2, "gold": 3}
                old_m = prev_entry.get("medal") or ""
                if medal_order.get(attempt_row["medal"], 0) > medal_order.get(old_m, 0):
                    prev_entry["medal"] = attempt_row["medal"]
            bucket[level_or_game_id] = prev_entry
            existing[bucket_name] = bucket
            existing["totalPoints"] = int(existing.get("totalPoints") or 0) + attempt_row["earned_points"]
            existing["coins"] = int(existing.get("coins") or 0) + attempt_row["coins_earned"]
            progress_data = existing

        save_data(data)

        if supabase_client:
            try:
                supabase_client.table("game_attempts").insert(attempt_row).execute()
            except Exception as e:
                print(f"[NOTE] Supabase game_attempts insert: {e}")

        saved = Database.save_game_progress(clean_module, progress_data, user_id=uid, child_id=cid)
        attempts = Database._fetch_module_attempts(data, uid, cid, clean_module, limit=60)
        return {
            "attempt": attempt_row,
            "previous_score": previous_score,
            "progress_data": saved["progress_data"],
            "attempts": attempts,
            "score_lookup": Database._build_score_lookup(attempts),
        }

    @staticmethod
    def get_game_history(
        module: str,
        user_id: Optional[str] = None,
        child_id: Optional[str] = None,
        level_or_game_id: Optional[str] = None,
        limit: int = 30,
    ) -> List[Dict[str, Any]]:
        clean_module = Database._validate_game_module(module)
        data = load_data()
        uid, cid = Database._resolve_game_scope(data, user_id, child_id)
        return Database._fetch_module_attempts(
            data, uid, cid, clean_module, level_or_game_id=level_or_game_id, limit=limit
        )

    @staticmethod
    def get_games_summary(
        user_id: Optional[str] = None,
        child_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        data = load_data()
        uid, cid = Database._resolve_game_scope(data, user_id, child_id)
        modules: Dict[str, Any] = {}
        limits = {
            "dyslexia": (10, 30),
            "dysgraphia": (10, 30),
            "dyscalculia": (6, 18),
        }
        all_attempts: List[Dict[str, Any]] = []
        for mod, (total_items, max_stars) in limits.items():
            state = Database.get_game_progress(mod, user_id=uid, child_id=cid)
            prog = state.get("progress_data") or {}
            mod_attempts = state.get("attempts") or []
            all_attempts.extend(mod_attempts)
            total_points, total_stars, completed_count, best_avg = Database._extract_module_metrics(mod, prog)
            latest = mod_attempts[0] if mod_attempts else None
            modules[mod] = {
                "module": mod,
                "completed_count": completed_count,
                "total_items": total_items,
                "total_stars": total_stars,
                "max_stars": max_stars,
                "total_points": total_points,
                "coins": int(prog.get("coins") or 0),
                "best_avg": best_avg,
                "last_score": int(latest.get("score") or 0) if latest else None,
                "last_title": latest.get("game_title") if latest else None,
                "last_played_at": latest.get("played_at") if latest else None,
                "attempts_count": len(mod_attempts),
            }

        all_attempts.sort(key=lambda a: a.get("played_at", ""), reverse=True)
        return {
            "user_id": uid,
            "child_id": cid,
            "modules": modules,
            "recent_attempts": all_attempts[:20],
        }

    @staticmethod
    def reset_game_progress(
        module: str,
        user_id: Optional[str] = None,
        child_id: Optional[str] = None,
    ) -> bool:
        clean_module = Database._validate_game_module(module)
        data = load_data()
        uid, cid = Database._resolve_game_scope(data, user_id, child_id)
        key = Database._game_progress_key(uid, cid, clean_module)

        if "game_progress" in data and key in data["game_progress"]:
            data["game_progress"].pop(key, None)
        data["game_attempts"] = [
            a for a in data.get("game_attempts", [])
            if not (a.get("user_id") == uid and (not cid or (a.get("child_id") or "") == cid) and a.get("module") == clean_module)
        ]
        save_data(data)

        if supabase_client:
            try:
                q1 = supabase_client.table("game_progress").delete().eq("user_id", uid).eq("module", clean_module)
                if cid:
                    q1 = q1.eq("child_id", cid)
                q1.execute()
                q2 = supabase_client.table("game_attempts").delete().eq("user_id", uid).eq("module", clean_module)
                if cid:
                    q2 = q2.eq("child_id", cid)
                q2.execute()
            except Exception as e:
                print(f"[NOTE] Supabase game reset: {e}")

        return True

    # --- PERSISTENT NON-EXPIRING AUTH SESSION TOKENS ---
    @staticmethod
    def _get_token_secret(data: Dict[str, Any]) -> bytes:
        _reload_env_if_changed()
        env_secret = (
            os.getenv("AUTH_TOKEN_SECRET", "").strip()
            or os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
            or os.getenv("SUPABASE_KEY", "").strip()
        )
        if env_secret:
            return hashlib.sha256(f"bodhsetu_session:{env_secret}".encode("utf-8")).digest()
        stored_secret = (data.get("auth_secret") or "").strip()
        if not stored_secret:
            stored_secret = secrets.token_hex(32)
            data["auth_secret"] = stored_secret
            save_data(data)
        return hashlib.sha256(f"bodhsetu_session:{stored_secret}".encode("utf-8")).digest()

    @staticmethod
    def _hash_session_token(token: str) -> str:
        return hashlib.sha256((token or "").strip().encode("utf-8")).hexdigest()

    @staticmethod
    def _extract_bearer_token(auth_header: Optional[str]) -> str:
        if not isinstance(auth_header, str):
            return ""
        raw = auth_header.strip()
        if raw.lower().startswith("bearer "):
            return raw[7:].strip()
        return raw

    @staticmethod
    def _find_user_record_by_id(data: Dict[str, Any], user_id: Optional[str]) -> Optional[Dict[str, Any]]:
        if not user_id:
            return None
        for u in data.get("users", []):
            if str(u.get("id") or "") == str(user_id):
                return u
        cur = data.get("user") or {}
        if str(cur.get("id") or "") == str(user_id):
            return cur
        if supabase_client and Database._is_valid_uuid(str(user_id)):
            try:
                res = supabase_client.table("profiles").select("*").eq("id", str(user_id)).limit(1).execute()
                if res.data and len(res.data) > 0:
                    sp = res.data[0]
                    rec = {
                        "id": str(sp.get("id")),
                        "name": sp.get("name") or "User",
                        "email": sp.get("email") or "",
                        "role": sp.get("role") or "Parent",
                        "avatar_url": sp.get("avatar_url") or "",
                        "phone": sp.get("phone") or "",
                        "bio": sp.get("bio") or "",
                        "password_hash": sp.get("password_hash") or "",
                        "is_verified": bool(sp.get("is_verified", True)),
                        "verified_via": sp.get("verified_via") or "email",
                        "created_at": sp.get("created_at") or datetime.now().isoformat(),
                    }
                    data.setdefault("users", []).append(rec)
                    save_data(data)
                    return rec
            except Exception as e:
                print(f"[NOTE] Supabase user lookup by id: {e}")
        return None

    @staticmethod
    def issue_auth_token(user_id: str) -> str:
        """Issue a non-expiring signed session token valid until manual logout."""
        data = load_data()
        secret = Database._get_token_secret(data)
        payload_dict = {
            "uid": str(user_id),
            "jti": str(uuid.uuid4()),
            "iat": datetime.now(timezone.utc).isoformat(),
        }
        payload_b64 = base64.urlsafe_b64encode(
            json.dumps(payload_dict, separators=(",", ":")).encode("utf-8")
        ).decode("ascii").rstrip("=")
        sig = hmac.new(secret, payload_b64.encode("utf-8"), hashlib.sha256).hexdigest()
        token = f"bs1.{payload_b64}.{sig}"
        token_hash = Database._hash_session_token(token)
        now_iso = datetime.now(timezone.utc).isoformat()

        sessions = data.setdefault("auth_sessions", {})
        sessions[token_hash] = {
            "user_id": str(user_id),
            "token_hash": token_hash,
            "revoked": False,
            "created_at": now_iso,
            "last_used_at": now_iso,
            "revoked_at": None,
        }
        save_data(data)

        if supabase_client:
            try:
                supabase_client.table("auth_sessions").insert({
                    "token_hash": token_hash,
                    "user_id": str(user_id),
                    "revoked": False,
                    "created_at": now_iso,
                    "last_used_at": now_iso,
                }).execute()
            except Exception as e:
                print(f"[NOTE] Supabase auth_sessions insert: {e}")

        return token

    @staticmethod
    def get_user_by_token(token: str) -> Optional[Dict[str, Any]]:
        """Validate a non-expiring session token unless it has been manually revoked."""
        clean = (token or "").strip()
        if not clean:
            return None

        parts = clean.split(".")
        if len(parts) != 3 or parts[0] != "bs1":
            return None
        payload_b64, sig = parts[1], parts[2]

        data = load_data()
        secret = Database._get_token_secret(data)
        expected_sig = hmac.new(secret, payload_b64.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            return None

        try:
            padded = payload_b64 + "=" * (-len(payload_b64) % 4)
            payload = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
            uid = str(payload.get("uid") or "")
        except Exception:
            return None
        if not uid:
            return None

        token_hash = Database._hash_session_token(clean)
        sessions = data.setdefault("auth_sessions", {})
        local_rec = sessions.get(token_hash)
        if local_rec and local_rec.get("revoked"):
            return None

        if supabase_client:
            try:
                res = (
                    supabase_client.table("auth_sessions")
                    .select("revoked, user_id")
                    .eq("token_hash", token_hash)
                    .limit(1)
                    .execute()
                )
                if res.data and len(res.data) > 0:
                    if res.data[0].get("revoked"):
                        if local_rec:
                            local_rec["revoked"] = True
                            save_data(data)
                        return None
            except Exception as e:
                print(f"[NOTE] Supabase auth_sessions verify: {e}")

        user_rec = Database._find_user_record_by_id(data, uid)
        if not user_rec:
            return None

        now_iso = datetime.now(timezone.utc).isoformat()
        if local_rec:
            local_rec["last_used_at"] = now_iso
        else:
            sessions[token_hash] = {
                "user_id": uid,
                "token_hash": token_hash,
                "revoked": False,
                "created_at": now_iso,
                "last_used_at": now_iso,
                "revoked_at": None,
            }

        sanitized = _sanitize_user(user_rec)
        data["active_user_id"] = sanitized["id"]
        data["user"] = sanitized
        save_data(data)

        if supabase_client:
            try:
                supabase_client.table("auth_sessions").update({
                    "last_used_at": now_iso,
                }).eq("token_hash", token_hash).execute()
            except Exception:
                pass

        return sanitized

    @staticmethod
    def revoke_auth_token(token: Optional[str]) -> bool:
        """Manually log out and invalidate the token permanently."""
        data = load_data()
        clean = (token or "").strip()
        now_iso = datetime.now(timezone.utc).isoformat()

        if clean:
            token_hash = Database._hash_session_token(clean)
            sessions = data.setdefault("auth_sessions", {})
            rec = sessions.get(token_hash) or {"token_hash": token_hash}
            rec["revoked"] = True
            rec["revoked_at"] = now_iso
            sessions[token_hash] = rec

            if supabase_client:
                try:
                    supabase_client.table("auth_sessions").update({
                        "revoked": True,
                        "revoked_at": now_iso,
                    }).eq("token_hash", token_hash).execute()
                except Exception as e:
                    print(f"[NOTE] Supabase auth_sessions revoke: {e}")

        data["active_user_id"] = ""
        data["user"] = DEFAULT_DATA["user"].copy()
        save_data(data)
        return True
