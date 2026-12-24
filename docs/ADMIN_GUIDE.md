# CRPF Administrator User Guide

## 1. Accessing the Admin Portal
Navigate to `/admin/login`. Public self-registration is intentionally disabled; accounts are provisioned exclusively by a **Super Admin**.

### Role Permissions
| Role | Capabilities |
| :--- | :--- |
| **Super Admin** | Full access: Content CMS, Applications, User RBAC provisioning, Audit Logs, Demo Data Purge |
| **Content Editor** | Edit Website Settings, Verticals, People, Research, Training Programmes, Partners, News, Events, Gallery |
| **Application Manager** | Review Training, Incubation, Collaboration, and Contact submissions; download private pitch decks; send email replies; export CSV |

## 2. Managing Content & Draft/Publish States
Every content entity supports `DRAFT`, `PUBLISHED`, and `ARCHIVED` states:
- Keep unverified profiles, patents, or partner entries in `DRAFT` until approved by CRPF leadership.
- Use the **Flag as Demonstration Record** checkbox if staging sample entries; once ready for production, a Super Admin can click **Purge Demo Records** from the Dashboard Overview to remove all `isDemo` placeholders in one action.

## 3. Training Programme Approval Gate
A training programme will **not** accept registrations on the public site unless all three conditions are met:
1. Publish status is `PUBLISHED`
2. **Schedule Approved** is checked
3. **Enrollment Open / Approved** is checked (and registration deadline has not passed)

Programme fees remain hidden until **Fees Approved for Public Display** is checked.

## 4. Reviewing Applications & Downloading Pitch Decks
1. Open **Applications & Enquiries** in the sidebar.
2. Select a queue tab (Training, Incubation, Collaborations, Contacts).
3. Click **Review** on any row to inspect details, update status (`Submitted`, `Under Review`, `Shortlisted`, `Accepted`, `Rejected`), record private **Internal Notes**, download private pitch decks, or send an official email response.
4. Click **Export CSV** to download filtered records (CSV cells are formula-injection protected).

## 5. Password Hygiene
Click **Password** in the bottom-left sidebar at any time to change your password. Passwords require at least 12 characters with uppercase, lowercase, digit, and special character.
