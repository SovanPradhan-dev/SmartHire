/**
 * Single source of truth for the auth session stored in localStorage.
 *
 * The JWT issued by the backend expires after 1 hour. The UI must never
 * assume "a token string exists" means "logged in" - it has to check the
 * token's `exp` claim too. This module centralises that logic so every
 * component agrees on what a valid session is.
 */

import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "token";
const USER_KEY = "user";

/* Decode a JWT payload. jwt-decode throws on malformed tokens,
   so we normalise every failure to null. */
export function decodeToken(token) {
  if (typeof token !== "string") return null;

  try {
    const payload = jwtDecode(token);
    return payload && typeof payload === "object" ? payload : null;
  } catch {
    return null;
  }
}

export function getToken() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || token === "undefined" || token === "null") return null;
    return token;
  } catch {
    return null;
  }
}

/**
 * A token is usable only if it decodes, carries an expiry and has not
 * expired yet. A small leeway avoids sending a token that dies in-flight.
 */
export function isTokenValid(token, leewaySeconds = 10) {
  const payload = decodeToken(token);
  if (!payload || typeof payload.exp !== "number") return false;
  return payload.exp * 1000 > Date.now() + leewaySeconds * 1000;
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    return user && typeof user === "object" ? user : null;
  } catch {
    return null;
  }
}

export function getSession() {
  const token = getToken();
  return {
    token,
    user: getUser(),
    valid: Boolean(token) && isTokenValid(token),
  };
}

export function hasValidSession() {
  return getSession().valid;
}

export function saveSession(token, user) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    if (user !== undefined) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  } catch {
    /* storage unavailable - session stays in memory for this page */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    /* noop */
  }
}
