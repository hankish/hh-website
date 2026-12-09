---
type: image
title: VirtaCal Appointment Scheduling System
images:
- src: ../media/virtacal-scheduler-desktop.png
  alt: VirtaCal - Scheduler (Desktop)
  description: Main scheduling interface, desktop view. I did the design for this tool but pulled extensively from Virta's brand guide. These pages are all rendered by Visualforce via a Force.com site. The Salesforce backend securely queries doctor availability from the Google Calendar API in real time.
- src: ../media/virtacal-scheduler-mobile.png
  alt: VirtaCal - Scheduler (Mobile)
  description: Main scheduling interface, mobile view. When the UI width shrinks under the mobile breakpoint the scheduling table switches to three columns and refreshes from the backend.
- src: ../media/virtacal-book-appointment.png
  alt: VirtaCal - Book Appointment
  description: After clicking a time in the scheduling table the Book Appointment dialog pops up.
- src: ../media/virtacal-scheduling-mobile.png
  alt: VirtaCal - Scheduling (Mobile)
  description: The user waits while the appointment is confirmed. If someone else grabbed that spot while we were browsing then the user is notified and the scheduling table is refreshed.
- src: ../media/virtacal-view-appointment-desktop.png
  alt: VirtaCal - View Appointment (Desktop)
  description: After scheduling the user is shown a confirmation page with little links to add the event to their calendar. The bottom action buttons allow cancelation or browsing for a new time (which takes the user back to the scheduling UI but doesn't cancel the appointment until a new time is booked).
contentfulId: 79AHB50he9VwDZGH1L6B93
---

This is the Visualforce-based frontend for a custom medical scheduling engine I designed and built for Virta.
