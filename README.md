# Campus Ride — Student Transportation Portal

Campus Ride is a complete frontend blueprint for digitizing daily student transportation at academic institutions. 

It transforms chaotic, paper-based bus rosters into a modern, self-serve portal where students can register, log in, book their daily rides, and track their approval status in real-time.

---

## 🛑 The Problem
In many academic institutions, managing daily student transportation is chaotic and opaque:
- **Paper-based Tracking:** Relying on physical rosters makes it impossible to know who is actually scheduled to be on the bus in real-time.
- **No Seat Visibility:** Students wait at stops without knowing if the approaching bus is already full, leading to delays and missed rides.
- **Administrative Overload:** Processing daily route changes and approvals manually takes hours mapping students to available fleet vehicles.

## ✅ The Solution
Campus Ride digitizes the entire transit layer into a streamlined, self-serve digital portal:
- **Centralized Booking:** Students lock in their routes, pickup points, and departure times digitally before they ever leave home.
- **Live Capacity Preview:** The booking panel instantly calculates and displays exactly how many seats are left on a given bus.
- **One-Click Administration:** Staff can review pending student requests, approve them instantly, and easily add new fleet vehicles as demand grows from the centralized Admin Dashboard.

---

## 🛠️ Technical Implementation

This project was built as a clean, component-driven frontend architecture. It is fully interactive using simulated state, making it the perfect foundation to wire up to a backend REST API (such as Node.js, Python/Django, or PHP) and a database.

### Frontend Architecture
*   **Semantic HTML5:** Fully accessible forms, structured logical tables, and clear navigation hierarchies.
*   **Vanilla CSS3:** Built entirely without CSS frameworks (no Tailwind or Bootstrap needed). Uses a custom CSS Variable token system (`--accent`, `--panel`, `--text`) to ensure consistent spacing, typography, and a modern, high-contrast flat-design aesthetic.
*   **Responsive Grid:** Utilizes modern CSS Grid and Flexbox to seamlessly adapt complex dashboards from desktop monitors down to mobile phone screens.
*   **Typography:** Powered by the highly legible `Inter` Google Font for maximum clarity on digital screens.

### Interactive Logic (Vanilla JavaScript)
All interactive behavior is powered by a single, heavily-commented ES6+ `main.js` file:
*   **Zero Dependencies:** No React, Vue, or jQuery. Fast, raw DOM manipulation.
*   **State Simulation:** The transport booking page dynamically filters route data (driver name, stops, seats, timeline) based on user selection in real-time.
*   **Event Delegation:** Efficiently handles form submissions, simulated database writes (e.g., adding routes to the admin table), and dashboard status toggling.
*   **Global Utilities:** Reusable functions like `flashMessage()` provide instant success/error feedback across all 7 pages.

---

## 🚀 Pages Included

1.  **`index.html`** - The public landing page showcasing the service benefits.
2.  **`student-registration.html`** - Account creation form.
3.  **`student-login.html`** - Secure portal entry.
4.  **`student-dashboard.html`** - The student's hub for checking their real-time transport status (Pending/Approved/Rejected).
5.  **`transport-booking.html`** - The live booking engine for selecting routes and seats.
6.  **`admin-dashboard.html`** - The staff control center for approving requests and managing bus routes.
7.  **`about.html`** - A detailed breakdown of the complete student workflow and technical architecture.
