---
'keyper-app': minor
---

- Complete basic auth flows on the app including Sign In, Sign Out, and Logout of all Devices.
- Account Recovery:
  - Share unique recovery key to recover lost account later.
  - Enable account recovery using the above key allowing the user to change master password.
- Session management on the server using session ID and device info.
- Logout of all devices deletes all active session.
- Issue refresh token for session validity upto 7 days.
