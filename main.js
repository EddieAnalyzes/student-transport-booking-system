/*
 * ============================================================
 *  main.js — Campus Ride Student Transportation Portal
 * ============================================================
 *
 *  This is the SINGLE JavaScript file for the entire site.
 *  All interactive behaviour lives here so the HTML pages
 *  stay clean and free of inline scripts.
 *
 *  HOW IT WORKS:
 *  1. flashMessage()    — Utility: shows a styled message in
 *                         any target element then clears it.
 *  2. Active nav link   — Detects current page and highlights
 *                         the matching nav link.
 *  3. Registration form — Validates and confirms submission.
 *  4. Login form        — Confirms login then redirects.
 *  5. Booking form      — Live route preview + summary on submit.
 *  6. Status toggles    — Dashboard badge highlight on click.
 *  7. Logout buttons    — Confirm dialog then redirects to login.
 *  8. Admin route form  — Appends new rows to the routes table.
 * ============================================================
 */


/* ── UTILITY: flashMessage ─────────────────────────────────────────────────
 *
 *  Shows a styled feedback message inside a given element, then
 *  removes it after 3 seconds.
 *
 *  @param {HTMLElement} target  — The element to write the message into.
 *  @param {string}      message — Text to show.
 *
 *  We assign the CSS class "flash-msg" which gives it the purple-tinted
 *  box styling defined in styles.css. After 3 s we clear both the text
 *  and the class so the element goes back to its default empty state.
 */
const flashMessage = (target, message) => {
    if (!target) return;  /* Guard: do nothing if the element doesn't exist */

    target.textContent = message;
    target.className   = "flash-msg";  /* Apply styled box from styles.css */

    /* Auto-clear after 3 seconds */
    setTimeout(() => {
        target.textContent = "";
        target.className   = "";
    }, 3000);
};


/* ── MAIN: runs after the entire DOM has loaded ─────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {

    /* ── 1. ACTIVE NAV LINK ──────────────────────────────────────────────
     *
     *  On every page load, compare each nav link's href to the
     *  filename of the current URL.
     *
     *  Example: if the URL is "…/student-login.html", the link
     *  whose href is "student-login.html" gets the "active" class,
     *  which gives it a purple highlight in the CSS.
     *
     *  Why location.pathname.split("/").pop()?
     *    pathname gives "/student-login.html", .split("/") makes an
     *    array, and .pop() grabs the last item: "student-login.html".
     *    If the page is the root ("/"), pop() returns "" so we fall
     *    back to "index.html".
     */
    const currentPage = location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".site-nav a").forEach((link) => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });


    /* ── 2. REGISTRATION FORM ────────────────────────────────────────────
     *
     *  The form lives on student-registration.html.
     *  id="registration-form"  — the <form> element.
     *  id="registration-result"— the <p> beneath the form for feedback.
     *
     *  On submit:
     *   • Prevent the default browser page reload.
     *   • Read the student's name from the input.
     *   • Show a success flash message with their name.
     *   • Reset all inputs so the form is blank again.
     */
    const registrationForm   = document.querySelector("#registration-form");
    const registrationResult = document.querySelector("#registration-result");

    if (registrationForm) {
        registrationForm.addEventListener("submit", (event) => {
            event.preventDefault();  /* Stop the form from reloading the page */

            /* Read the name field — use "Student" as a fallback if empty */
            const name = registrationForm
                .querySelector("input[name='student-name']").value || "Student";

            flashMessage(
                registrationResult,
                `✅ ${name} registered successfully! You can now log in.`
            );

            registrationForm.reset();  /* Clear all inputs after submission */
        });
    }


    /* ── 3. LOGIN FORM ───────────────────────────────────────────────────
     *
     *  The form lives on student-login.html.
     *  id="login-form"   — the <form> element.
     *  id="login-result" — the <p> beneath the form for feedback.
     *
     *  On submit:
     *   • Show a confirmation flash message.
     *   • Wait 1.5 seconds, then redirect to the dashboard.
     *     (In a real app the redirect would happen after the server
     *      validates the credentials and returns a session token.)
     */
    const loginForm   = document.querySelector("#login-form");
    const loginResult = document.querySelector("#login-result");

    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            flashMessage(loginResult, "✅ Login accepted — redirecting to your dashboard…");
            loginForm.reset();

            /* Redirect after 1.5 s to let the student read the message */
            setTimeout(() => {
                window.location.href = "student-dashboard.html";
            }, 1500);
        });
    }


    /* ── 4. BOOKING FORM + LIVE ROUTE PREVIEW ────────────────────────────
     *
     *  The form lives on transport-booking.html.
     *  id="booking-form"   — the <form> element.
     *  id="booking-summary"— the <p> that shows the confirmation line.
     *
     *  The live preview section (booking-panel) contains:
     *   #route-preview   — one-line route description            (updates on route change)
     *   #route-driver    — driver's name                         (same)
     *   #available-seats — number of seats left                  (same)
     *   #arrival-time    — estimated arrival time                 (same)
     *   #next-stop       — name of the next stop on the route    (same)
     *   #route-timeline  — ordered list of stops with times      (same)
     *   #pickup-hint     — tip that matches the pickup location   (updates on pickup change)
     *
     *  DATA STRUCTURES
     *  ───────────────
     *  routeData  — Object keyed by bus name. Contains all the
     *               live-preview values for each route option.
     *  pickupHints— Object keyed by pickup location name. Contains
     *               a plain-English boarding tip for each stop.
     */
    const bookingForm    = document.querySelector("#booking-form");
    const bookingSummary = document.querySelector("#booking-summary");

    if (bookingForm) {

        /* Grab all the elements we will update in the live preview */
        const routeSelect   = bookingForm.querySelector("select[name='route']");
        const pickupSelect  = bookingForm.querySelector("select[name='pickup']");
        const routePreview  = document.querySelector("#route-preview");
        const driverLabel   = document.querySelector("#route-driver");
        const seatsLabel    = document.querySelector("#available-seats");
        const arrivalLabel  = document.querySelector("#arrival-time");
        const nextStopLabel = document.querySelector("#next-stop");
        const timelineList  = document.querySelector("#route-timeline");
        const pickupHint    = document.querySelector("#pickup-hint");

        /*
         * Route data object.
         * Each key matches the <option value="..."> in the route <select>.
         * Properties:
         *   driver      — Name displayed in the preview panel.
         *   seats       — Remaining seat count (simulated).
         *   arrival     — Estimated school arrival time.
         *   nextStop    — Name of the next intermediate stop.
         *   description — One-line summary of the full route.
         *   timeline    — Array of strings, each a stop + time.
         */
        const routeData = {
            "Bus 1": {
                driver:      "Mr. Eze",
                seats:       "8 seats left",
                arrival:     "6:45 AM",
                nextStop:    "National Library",
                description: "GRA Gate → National Library → Hillcrest School main gate.",
                timeline: [
                    "6:00 AM — Depart GRA Gate",
                    "6:20 AM — Stop at National Library",
                    "6:45 AM — Arrive at Hillcrest School"
                ]
            },
            "Bus 2": {
                driver:      "Ms. Amina",
                seats:       "5 seats left",
                arrival:     "6:55 AM",
                nextStop:    "Stadium Road",
                description: "Rumuola Junction → Stadium Road → Hillcrest School campus.",
                timeline: [
                    "6:10 AM — Depart Rumuola Junction",
                    "6:35 AM — Stop at Stadium Road",
                    "6:55 AM — Arrive at Hillcrest School"
                ]
            },
            "Bus 3": {
                driver:      "Mr. Olumide",
                seats:       "3 seats left",
                arrival:     "6:40 AM",
                nextStop:    "GRA Junction",
                description: "Ada George Roundabout → GRA Junction → Hillcrest School upstairs lot.",
                timeline: [
                    "5:55 AM — Depart Ada George Roundabout",
                    "6:15 AM — Pass through GRA Junction",
                    "6:40 AM — Arrive at Hillcrest School"
                ]
            }
        };

        /*
         * Pickup hints object.
         * Each key matches the <option value="..."> in the pickup <select>.
         * Gives students practical boarding advice for each location.
         */
        const pickupHints = {
            "GRA Gate":              "Security gate opens at 5:45 AM — board by 6:00 AM sharp.",
            "Rumuola Junction":      "Board opposite the market; arrive at least 5 minutes early.",
            "Ada George Roundabout": "Meet at the commercial bus stand — seats fill up fast."
        };

        /*
         * updateRouteDetails()
         * ─────────────────────
         * Reads the currently selected route, looks it up in routeData,
         * then pushes all the values into the live-preview elements.
         * Called on page load AND every time the route <select> changes.
         */
        const updateRouteDetails = () => {
            const selectedRoute = routeSelect ? routeSelect.value : "";
            const detail        = routeData[selectedRoute];  /* Undefined if no match */

            /* Description line */
            if (routePreview) {
                routePreview.textContent = detail
                    ? detail.description
                    : "Select a route to see the driver, schedule, and seat availability.";
            }

            /* Single-value stat labels */
            if (driverLabel)   driverLabel.textContent   = detail ? detail.driver   : "—";
            if (seatsLabel)    seatsLabel.textContent     = detail ? detail.seats    : "—";
            if (arrivalLabel)  arrivalLabel.textContent   = detail ? detail.arrival  : "—";
            if (nextStopLabel) nextStopLabel.textContent  = detail ? detail.nextStop : "—";

            /* Build the timeline <ul> from the array, or show a placeholder */
            if (timelineList) {
                timelineList.innerHTML = "";  /* Clear previous entries */

                const entries = detail
                    ? detail.timeline
                    : ["Select a route above to preview upcoming stops."];

                entries.forEach((entry) => {
                    const li = document.createElement("li");
                    li.textContent = entry;
                    timelineList.appendChild(li);
                });
            }
        };

        /* Attach event listener and call once on load to populate defaults */
        if (routeSelect) {
            routeSelect.addEventListener("change", updateRouteDetails);
            updateRouteDetails();  /* Run immediately so panel isn't blank */
        }

        /*
         * pickupSelect — updates the hint text when the user
         * chooses a pickup location. Also triggers on page load
         * via dispatchEvent so the hint always shows something.
         */
        if (pickupSelect && pickupHint) {
            pickupSelect.addEventListener("change", () => {
                const hint = pickupHints[pickupSelect.value];
                pickupHint.textContent = hint
                    || "Choose a pickup point above to see the boarding tip.";
            });

            /* Trigger immediately so the hint isn't empty on load */
            pickupSelect.dispatchEvent(new Event("change"));
        }

        /*
         * Booking form submit — creates a confirmation line with
         * the chosen route, driver, pickup location, and time.
         */
        bookingForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const route  = routeSelect  ? routeSelect.value  : "—";
            const pickup = pickupSelect ? pickupSelect.value : "—";
            const time   = bookingForm.querySelector("input[name='pickup-time']").value;
            const driver = routeData[route] ? routeData[route].driver : "your assigned driver";

            if (bookingSummary) {
                bookingSummary.textContent =
                    `✅ Booked! ${route} (${driver}) will meet you at ${pickup}` +
                    ` at ${time || "the scheduled time"}. Awaiting admin approval.`;
                bookingSummary.className = "flash-msg";
            }
        });

    } /* end if (bookingForm) */


    /* ── 5. DASHBOARD STATUS TOGGLE ──────────────────────────────────────
     *
     *  The student dashboard has three status badges (Pending / Approved /
     *  Rejected) and a matching button for each.
     *
     *  Each button carries  data-status-target="<badge-id>"  in the HTML.
     *  When clicked:
     *   1. Remove "highlight" from ALL badges (resets any previous highlight).
     *   2. Add "highlight" to the badge whose id matches data-status-target.
     *
     *  The "highlight" class in CSS adds a glowing purple outline so the
     *  student can see which state their request is currently in.
     */
    const statusButtons = document.querySelectorAll("[data-status-target]");

    statusButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.statusTarget;

            /* Reset all badges first */
            document.querySelectorAll(".status-badge")
                .forEach((badge) => badge.classList.remove("highlight"));

            /* Highlight only the targeted badge */
            const targetBadge = document.querySelector(`#${targetId}`);
            if (targetBadge) targetBadge.classList.add("highlight");
        });
    });


    /* ── 6. LOGOUT BUTTONS ───────────────────────────────────────────────
     *
     *  Both the student dashboard and admin dashboard have logout buttons
     *  with the class "logout-btn".
     *
     *  Behaviour:
     *   • Show a browser confirm() dialog asking for confirmation.
     *   • If the student clicks OK, redirect to the login page.
     *   • If they click Cancel, nothing happens.
     *
     *  event.preventDefault() stops any accidental navigation if the button
     *  is accidentally placed inside an <a> tag.
     */
    const logoutButtons = document.querySelectorAll(".logout-btn");

    logoutButtons.forEach((button) => {
        button.addEventListener("click", (event) => {
            event.preventDefault();

            const confirmed = confirm("Log out now? Your session will end.");
            if (confirmed) {
                window.location.href = "student-login.html";
            }
        });
    });


    /* ── 7. ADMIN ROUTE MANAGEMENT TABLE ────────────────────────────────
     *
     *  The admin dashboard has a small form (id="route-form") to add
     *  new buses and routes. On submit:
     *   1. Read the bus number and route name from the inputs.
     *   2. Create a new <tr> with two <td> cells.
     *   3. Append it to the <tbody> of the route table (id="route-table").
     *   4. Reset the form so the admin can immediately add another row.
     *
     *  Guard conditions:
     *   • If either input is empty, do nothing (the "required" attribute
     *     on the inputs will naturally block submission, but the check
     *     here is a safety net for programmatic calls).
     *   • If the table body doesn't exist (wrong page), skip silently.
     */
    const routeForm = document.querySelector("#route-form");

    if (routeForm) {
        routeForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const busInput   = routeForm.querySelector("input[name='bus-number']");
            const routeInput = routeForm.querySelector("input[name='route-name']");
            const tableBody  = document.querySelector("#route-table tbody");

            const bus   = busInput   ? busInput.value.trim()   : "";
            const route = routeInput ? routeInput.value.trim() : "";

            if (bus && route && tableBody) {
                /* Build the new row safely using textContent (prevents XSS) */
                const row  = document.createElement("tr");
                const tdBus   = document.createElement("td");
                const tdRoute = document.createElement("td");

                tdBus.textContent   = bus;
                tdRoute.textContent = route;

                row.appendChild(tdBus);
                row.appendChild(tdRoute);
                tableBody.appendChild(row);

                routeForm.reset();  /* Clear inputs for the next entry */
            }
        });
    }

}); /* end DOMContentLoaded */
