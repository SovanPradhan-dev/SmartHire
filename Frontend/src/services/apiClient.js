import axios from "axios";
import { clearSession } from "./session";

export const SESSION_EXPIRED_EVENT = "smarthire:session-expired";

let installed = false;

/**
 * When the backend rejects a token (expired, wrong secret, user deleted, …)
 * it answers 401. Instead of letting each screen show its own confusing
 * "sign in required" message while the navbar still shows an avatar, we
 * clear the stale session once and broadcast a single event that the app
 * uses to redirect to /signin.
 *
 * Only requests that actually carried an Authorization header are treated
 * as session failures - a 401 from /user/signin simply means bad
 * credentials and must stay on the form.
 */
export function installAuthInterceptor() {
  if (installed) return;
  installed = true;

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      const sentAuthHeader = Boolean(error?.config?.headers?.Authorization);

      if (status === 401 && sentAuthHeader) {
        clearSession();
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
      }

      return Promise.reject(error);
    }
  );
}
