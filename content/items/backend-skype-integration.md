---
type: card-hero
title: Integration between Salesforce and an FTP Server
subtitle: Skype
icon: ../media/skype-logo.png
image: ../media/skype-hero-image.jpg
contentfulId: 1kfIuV51nOE5PETzVyY3oZ
---

This one was fun! Back before they were acquired by Microsoft, Skype had an integration problem. Their European sales team was in Estonia and was running on top of a legacy software stack. The US operation was using Salesforce and needed some way to synchronize the activities of the European team back into SFDC.

After multiple rounds of design and research we finally figured out that the only reliable way to get the information was to use a secure FTP server as an intermediary system to pass the information back to SFDC. Because Salesforce couldn't connect directly to SFTP servers I built a piece of middleware which regularly polled the server then loaded the information into Salesforce opportunities using the Salesforce API.

The eventual solution was completely automated and very reliable, but it took a lot of creativity to get there.
