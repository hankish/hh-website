---
type: card-hero
title: PubSub / Salesforce Integration
subtitle: Virta Health
icon: ../media/virta-logo.png
image: ../media/google-pubsub.svg
contentfulId: 1Vv0OEVcCkSKsgZeVhChxs
---

Virta uses both AWS and GCP to house various aspects of their application infrastructure and Salesforce to handle new patient enrollment. There was always sort of a firewall between AWS/GCP and Salesforce. I spearheaded a project aimed at breaking down this firewall with Google Cloud PubSub.

The goal was to enable scalable, bi-directional asynchronous communication between GCP and Salesforce while also ensuring loose coupling between the two systems. The big issue was the lack of a Google PubSub client library in Apex.

I designed and built a custom Apex client library for PubSub along with a recurring batch process to keep the two systems in sync. I also designed a simple message processing architecture along and created a set of Apex interfaces which made it easy to quickly spin up new message processors with very little new code.
