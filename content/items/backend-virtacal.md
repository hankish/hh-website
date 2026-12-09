---
type: card-hero
title: Patient Appointment Scheduling Engine
subtitle: Virta Health
icon: ../media/virta-logo.png
image: ../media/virtacal-view-appointment-desktop.png
contentfulId: 6J6zpgFjbFJXDAcrfn3r99
---

A couple of years back Virta was running into a scheduling problem. Being an innovative online medical provider, they use Salesforce to run some of the thornier parts of their patient enrollment process. Like any medical service provider, one key aspect of that enrollment process is talking to a doctor. And in order to do that patients need to schedule appointments. They were initially using Calendly to handle scheduling, which is a great tool, but at some point it just wasn't up to snuff.  They needed to handle a Venn diagram of overlapping requirements: each doctor's licensed states, the physical location of the patient on the day of the call, the insurance restrictions of their employer, state-by-state regulatory requirements and more.

After an exhaustive search for existing tools we couldn't find a single one that met all of our requirements without forcing us to adopt some complicated and incompatible piece of software designed for a completely different use case. So I built one! Over the course of about three months I design and implemented a completely custom scheduling engine built in native Salesforce that handled all of the complexity and added zero recurring cost.

The resulting tool is called VirtaCal. It was launched with zero bugs and is still in use today. The frontend is a streamlined scheduling UI (you can see it in the [frontend section](/frontend) of the website). The backend, however, is doing a ton of work. It pulls together information from the Google Calendar API and 6 different records in Salesforce and then executes the complex Venn diagram of logic needed to see which doctors are available for a given patient on a given day. Then it summarizes everything into a collection of appointment slots and passes them to the frontend. And it does all of that in native Apex code while the page is loading, all without hitting any of Salesforce's [infamous governor limits](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_gov_limits.htm).

There were a lot of algorithmic backflips needed to make everything work, but the result has proven to be a bulletproof tool that has been able to iterate and grow as Virta's needs have evolved.
